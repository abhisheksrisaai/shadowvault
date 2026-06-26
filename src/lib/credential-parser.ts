export interface ParsedCredential {
  type: "password" | "apikey" | "creditcard" | "note" | "personal";
  name: string;
  fields: Record<string, string>;
}

const URL_PATTERN = /https?:\/\/(?:www\.)?([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)/i;
const DOMAIN_PATTERN = /^([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)$/i;
const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const API_KEY_PATTERNS = [
  /sk-[a-zA-Z0-9]{20,}/,
  /pk-[a-zA-Z0-9]{20,}/,
  /rk-[a-zA-Z0-9]{20,}/,
  /[A-Za-z0-9_-]{20,}/,
];
const CREDIT_CARD_PATTERN = /\b(?:\d{4}[-\s]?){3}\d{4}\b/;

function extractDomain(url: string): string | null {
  const match = url.match(URL_PATTERN);
  if (match) return match[1];
  const dm = url.match(DOMAIN_PATTERN);
  if (dm) return dm[1];
  return null;
}

function capitalizeName(domain: string): string {
  return domain
    .replace(/\.[a-z]+$/, "")
    .split(/[.-]/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

function hasApiKey(text: string): string | null {
  for (const pat of API_KEY_PATTERNS) {
    const match = text.match(pat);
    if (match) return match[0];
  }
  return null;
}

function hasCreditCard(text: string): string | null {
  const clean = text.replace(/[\s-]/g, "");
  if (/^\d{16}$/.test(clean)) {
    const match = text.match(CREDIT_CARD_PATTERN);
    if (match) return match[0].replace(/[\s-]/g, "");
  }
  return null;
}

function extractKvPairs(
  text: string,
): { label: string; value: string }[] {
  const pairs: { label: string; value: string }[] = [];
  const lines = text.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("http")) continue;
    const sepIdx = trimmed.search(/[:=]/);
    if (sepIdx > 0) {
      const key = trimmed.slice(0, sepIdx).trim().toLowerCase();
      const val = trimmed.slice(sepIdx + 1).trim();
      if (key && val && val.length < 500) {
        pairs.push({ label: key, value: val });
      }
    }
  }
  return pairs;
}

export function parseCredential(input: string): ParsedCredential {
  const text = input.trim();
  if (!text) {
    return { type: "note", name: "New Secret", fields: {} };
  }

  const domain = extractDomain(text);
  const apiKey = hasApiKey(text);
  const creditCard = hasCreditCard(text);
  const emails = text.match(EMAIL_PATTERN);
  const kvPairs = extractKvPairs(text);
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const singleLine = lines.length === 1;

  const fieldMap: Record<string, string> = {};

  for (const { label, value } of kvPairs) {
    if (
      /^user(name|id)?$/i.test(label) ||
      /^email$/i.test(label)
    ) {
      fieldMap.username = value;
    } else if (
      /^pass(word)?$/i.test(label) ||
      /^pswd?$/i.test(label) ||
      /^secret$/i.test(label)
    ) {
      fieldMap.password = value;
    } else if (
      /^(api[_-]?)?key$/i.test(label) ||
      /^token$/i.test(label) ||
      /^apikey$/i.test(label)
    ) {
      fieldMap.key = value;
    } else if (
      /^url$/i.test(label) ||
      /^site$/i.test(label) ||
      /^link$/i.test(label) ||
      /^website$/i.test(label)
    ) {
      fieldMap.website = value;
    } else if (/^notes?$/i.test(label)) {
      fieldMap.notes = value;
    } else if (/^name$/i.test(label)) {
      fieldMap.fullName = value;
    } else if (/^phone$/i.test(label)) {
      fieldMap.phone = value;
    } else if (/^address?$/i.test(label)) {
      fieldMap.address = value;
    }
  }

  if (apiKey) {
    if (!fieldMap.key) fieldMap.key = apiKey;
    if (domain) {
      fieldMap.service = capitalizeName(domain);
    }
    if (!kvPairs.some((p) => /^service/i.test(p.label)) && !fieldMap.service) {
      const svc = domain
        ? capitalizeName(domain)
        : emails
        ? emails[0].split("@")[1].split(".")[0]
        : undefined;
      if (svc) fieldMap.service = svc;
    }
    const name =
      kvPairs.find((p) => /^name/i.test(p.label))?.value ||
      fieldMap.service ||
      (domain ? capitalizeName(domain) : "API Key");
    return { type: "apikey", name, fields: fieldMap };
  }

  if (creditCard) {
    fieldMap.number = creditCard;
    for (const { label, value } of kvPairs) {
      if (/^cardholder/i.test(label)) fieldMap.cardholder = value;
      if (/^expir/i.test(label)) fieldMap.expiry = value;
      if (/^cvv/i.test(label)) fieldMap.cvv = value;
    }
    const name = kvPairs.find((p) => /^name/i.test(p.label))?.value || "Credit Card";
    return { type: "creditcard", name, fields: fieldMap };
  }

  if (fieldMap.password || fieldMap.username || fieldMap.website) {
    if (domain && !fieldMap.website) {
      fieldMap.website = text.match(URL_PATTERN)?.[0] || `https://${domain}`;
    }
    if (emails && !fieldMap.username) {
      fieldMap.username = emails[0];
    }
    const name =
      kvPairs.find((p) => /^name/i.test(p.label))?.value ||
      (domain ? capitalizeName(domain) : "Password");
    return { type: "password", name, fields: fieldMap };
  }

  if (domain && singleLine) {
    return {
      type: "password",
      name: capitalizeName(domain),
      fields: { website: text.match(URL_PATTERN)?.[0] || `https://${domain}` },
    };
  }

  if (
    emails &&
    fieldMap.username
  ) {
    return { type: "password", name: capitalizeName(domain || emails[0].split("@")[1].split(".")[0]), fields: fieldMap };
  }

  if (
    emails &&
    lines.length <= 2 &&
    !fieldMap.password
  ) {
    const passLine = lines.find(
      (l) => !EMAIL_PATTERN.test(l) && !URL_PATTERN.test(l),
    );
    if (passLine) {
      fieldMap.password = passLine;
    }
    if (domain) {
      fieldMap.website = text.match(URL_PATTERN)?.[0] || `https://${domain}`;
    } else {
      fieldMap.website = `https://${emails[0].split("@")[1]}`;
    }
    fieldMap.username = emails[0];
    const svc = domain
      ? capitalizeName(domain)
      : capitalizeName(emails[0].split("@")[1].split(".")[0]);
    return { type: "password", name: svc, fields: fieldMap };
  }

  const personalFields = ["fullName", "email", "phone", "address"];
  const hasPersonal = personalFields.some((f) => fieldMap[f]);
  if (
    hasPersonal ||
    (kvPairs.some(
      (p) =>
        /^(full\s*name|phone|address)$/i.test(p.label),
    ))
  ) {
    const name = kvPairs.find((p) => /^name/i.test(p.label))?.value || "Personal Info";
    return { type: "personal", name, fields: fieldMap };
  }

  if (text.length > 20) {
    if (fieldMap.key || fieldMap.service) {
      return {
        type: "apikey",
        name: fieldMap.service || "API Key",
        fields: fieldMap,
      };
    }
    return {
      type: "note",
      name: text.split("\n")[0].slice(0, 40) || "Secure Note",
      fields: { content: text },
    };
  }

  return { type: "password", name: text, fields: { username: text } };
}
