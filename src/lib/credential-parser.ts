export interface ParsedCredential {
  type: "password" | "apikey" | "creditcard" | "note" | "personal";
  name: string;
  fields: Record<string, string>;
}

const URL_CRED_PATTERN = /https?:\/\/([^:\/@]+)(?::([^@]+))?@([^\/\s]+)/i;
const URL_PATTERN = /https?:\/\/(?:www\.)?([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)/i;
const DOMAIN_PATTERN = /^([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)$/i;
const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

const API_KEY_PATTERNS: { regex: RegExp; label: string }[] = [
  { regex: /gh[psu]_[A-Za-z0-9]{36,}/, label: "GitHub Token" },
  { regex: /github_pat_[A-Za-z0-9_]{30,}/, label: "GitHub PAT" },
  { regex: /glpat-[A-Za-z0-9_-]{20,}/, label: "GitLab Token" },
  { regex: /AKIA[A-Z0-9]{16}/, label: "AWS Access Key" },
  { regex: /sk-[A-Za-z0-9]{20,}/, label: "OpenAI Key" },
  { regex: /sk-[A-Za-z0-9_-]{20,}/, label: "OpenAI Key" },
  { regex: /pk-[A-Za-z0-9]{20,}/, label: "Publishable Key" },
  { regex: /rk-[A-Za-z0-9]{20,}/, label: "Restricted Key" },
  { regex: /sk_live_[A-Za-z0-9]{20,}/, label: "Stripe Live Key" },
  { regex: /sk_test_[A-Za-z0-9]{20,}/, label: "Stripe Test Key" },
  { regex: /pk_live_[A-Za-z0-9]{20,}/, label: "Stripe Live Publishable" },
  { regex: /pk_test_[A-Za-z0-9]{20,}/, label: "Stripe Test Publishable" },
  { regex: /xox[abprs]-[A-Za-z0-9-]{20,}/, label: "Slack Token" },
  { regex: /AIza[0-9A-Za-z_-]{35}/, label: "Google API Key" },
  { regex: /ya29\.[A-Za-z0-9_-]{100,}/, label: "Google OAuth Token" },
  { regex: /SG\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/, label: "SendGrid Key" },
  { regex: /sx-[A-Za-z0-9_-]{20,}/, label: "Sentry Token" },
  { regex: /key-[A-Za-z0-9]{20,}/, label: "API Key" },
  { regex: /[A-Za-z0-9_-]{30,}/, label: "Generic Key" },
];

const CREDIT_CARD_PATTERN = /\b(?:\d{4}[-\s]?){3}\d{4}\b/;

function luhnCheck(num: string): boolean {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function extractDomain(text: string): string | null {
  const urlCredMatch = text.match(URL_CRED_PATTERN);
  if (urlCredMatch) return extractDomain(`https://${urlCredMatch[3]}`);
  const match = text.match(URL_PATTERN);
  if (match) return match[1];
  const dm = text.match(DOMAIN_PATTERN);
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

function tryParseJson(text: string): Record<string, string> | null {
  try {
    const obj = JSON.parse(text);
    if (typeof obj !== "object" || obj === null) return null;
    const flat: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === "string") flat[k.toLowerCase()] = v;
      else if (typeof v === "number") flat[k.toLowerCase()] = String(v);
    }
    return Object.keys(flat).length > 0 ? flat : null;
  } catch {
    return null;
  }
}

function detectApiKey(text: string): { value: string; label: string } | null {
  for (const { regex, label } of API_KEY_PATTERNS) {
    const match = text.match(regex);
    if (match) return { value: match[0], label };
  }
  return null;
}

function hasCreditCard(text: string): string | null {
  const clean = text.replace(/[\s-]/g, "");
  if (!/^\d{16}$/.test(clean) && !/^\d{15}$/.test(clean)) return null;
  if (!luhnCheck(clean)) return null;
  const match = text.match(CREDIT_CARD_PATTERN);
  return match ? match[0].replace(/[\s-]/g, "") : null;
}

const FIELD_LABEL_MAP: Record<string, string[]> = {
  username: ["user(name|id)?", "login", "email", "e-?mail", "account", "uid"],
  password: ["pass(word)?", "pswd?", "secret", "pwd", "passwd"],
  apiKey: ["(api[_-]?)?key", "token", "apikey", "api_secret", "client_secret", "secret_key"],
  website: ["url", "site", "link", "website", "web", "host", "domain", "endpoint"],
  notes: ["notes?", "comment", "description", "desc", "remark"],
  fullName: ["(full[ _-]?)?name", "fullname"],
  phone: ["phone", "mobile", "tel", "telephone", "contact"],
  address: ["address?", "location", "addr"],
  service: ["service", "app", "application", "provider"],
  cardholder: ["cardholder", "holder", "name on card", "card name"],
  expiry: ["expir(y|es?|ation)", "exp", "valid thru", "valid through", "mm/yy", "mm/yyyy"],
  cvv: ["cvv", "cvc", "ccv", "security code", "cid"],
  number: ["number", "ccnum", "card number", "cc number", "pan"],
  content: ["content", "text", "message", "body", "note"],
};

function normalizeLabel(label: string): string | null {
  const lower = label.trim().toLowerCase();
  for (const [field, patterns] of Object.entries(FIELD_LABEL_MAP)) {
    if (patterns.some((p) => new RegExp(`^${p}$`, "i").test(lower))) return field;
  }
  return null;
}

function extractKvPairs(text: string): { label: string; value: string }[] {
  const pairs: { label: string; value: string }[] = [];
  const lines = text.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (
      /^export\s+/i.test(trimmed) &&
      /=/.test(trimmed)
    ) {
      const afterExport = trimmed.replace(/^export\s+/i, "");
      const sepIdx = afterExport.search(/[=:]/);
      if (sepIdx > 0) {
        const key = afterExport.slice(0, sepIdx).trim().toLowerCase();
        const val = afterExport.slice(sepIdx + 1).trim().replace(/^["']|["']$/g, "");
        if (key && val) pairs.push({ label: key, value: val });
      }
      continue;
    }
    const sepIdx = trimmed.search(/[:=]/);
    if (sepIdx > 0 && !trimmed.startsWith("http")) {
      const key = trimmed.slice(0, sepIdx).trim();
      const val = trimmed.slice(sepIdx + 1).trim().replace(/^["']|["']$/g, "");
      if (key && val && val.length < 1000) {
        pairs.push({ label: key.toLowerCase(), value: val });
      }
    }
  }
  return pairs;
}

function detectSeparatorFormat(lines: string[]): { email: string; password: string } | null {
  if (lines.length !== 2) return null;
  const first = lines[0];
  const second = lines[1];
  if (EMAIL_PATTERN.test(first) && !EMAIL_PATTERN.test(second) && !URL_PATTERN.test(second)) {
    return { email: first.match(EMAIL_PATTERN)?.[0] || first, password: second };
  }
  return null;
}

function detectInlineCreds(line: string): { email: string; password: string } | null {
  for (const sep of [" | ", "||", " |", "| ", "\t"]) {
    const parts = line.split(sep).map((s) => s.trim());
    if (parts.length === 2 && EMAIL_PATTERN.test(parts[0]) && !EMAIL_PATTERN.test(parts[1])) {
      return { email: parts[0], password: parts[1] };
    }
  }
  return null;
}

function detectBrowserExport(lines: string[]): { url: string; username: string; password: string } | null {
  for (const line of lines) {
    const parts = line.split(",").map((s) => s.trim());
    if (parts.length >= 3 && URL_PATTERN.test(parts[0])) {
      return { url: parts[0], username: parts[1], password: parts.slice(2).join(",") };
    }
  }
  return null;
}

const PERSONAL_FIELD_LABELS = new Set([
  "fullName", "phone", "address", "email",
]);

export function parseCredential(input: string): ParsedCredential {
  const text = input.trim();
  if (!text) return { type: "note", name: "New Secret", fields: {} };

  if (text.startsWith("{") || text.startsWith("[")) {
    const jsonFields = tryParseJson(text);
    if (jsonFields) {
      const fieldMap: Record<string, string> = {};
      const labelOverride = new Map<string, string>([
        ["username", "username"], ["password", "password"], ["email", "username"],
        ["api_key", "key"], ["token", "key"], ["apikey", "key"],
        ["name", "fullName"], ["phone", "phone"], ["address", "address"],
        ["url", "website"], ["website", "website"],
        ["card_number", "number"], ["cvv", "cvv"], ["expiry", "expiry"],
        ["cardholder", "cardholder"],
      ]);
      for (const [k, v] of Object.entries(jsonFields)) {
        const mapped = labelOverride.get(k);
        if (mapped) fieldMap[mapped] = v;
      }

      if (jsonFields.password || jsonFields.username || jsonFields.email) {
        const name = jsonFields.name || jsonFields.service || capitalizeName(jsonFields.host || jsonFields.url || "") || "Password";
        return { type: "password", name, fields: fieldMap };
      }
      if (jsonFields.api_key || jsonFields.token || jsonFields.apikey) {
        const name = jsonFields.name || jsonFields.service || "API Key";
        return { type: "apikey", name, fields: fieldMap };
      }
      if (jsonFields.card_number || jsonFields.cvv) {
        const name = jsonFields.name || "Credit Card";
        return { type: "creditcard", name, fields: fieldMap };
      }
      if (PERSONAL_FIELD_LABELS.has(Object.keys(jsonFields)[0])) {
        const name = jsonFields.name || "Personal Info";
        return { type: "personal", name, fields: fieldMap };
      }
    }
  }

  const urlCredMatch = text.match(URL_CRED_PATTERN);
  const domain = extractDomain(text);
  const apiKey = detectApiKey(text);
  const creditCard = hasCreditCard(text);
  const emails = text.match(EMAIL_PATTERN);
  const kvPairs = extractKvPairs(text);
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const singleLine = lines.length === 1;
  const separatorCreds = !singleLine ? detectSeparatorFormat(lines) : null;
  const inlineCreds = singleLine ? detectInlineCreds(lines[0]) : null;
  const browserExport = detectBrowserExport(lines);

  const fieldMap: Record<string, string> = {};

  for (const { label, value } of kvPairs) {
    const normalized = normalizeLabel(label);
    if (normalized) {
      if (normalized === "username") fieldMap.username = value;
      else if (normalized === "password") fieldMap.password = value;
      else if (normalized === "apiKey") fieldMap.key = value;
      else if (normalized === "website") fieldMap.website = value;
      else if (normalized === "notes") fieldMap.notes = value;
      else if (normalized === "fullName") fieldMap.fullName = value;
      else if (normalized === "phone") fieldMap.phone = value;
      else if (normalized === "address") fieldMap.address = value;
      else if (normalized === "service") fieldMap.service = value;
      else if (normalized === "cardholder") fieldMap.cardholder = value;
      else if (normalized === "expiry") fieldMap.expiry = value;
      else if (normalized === "cvv") fieldMap.cvv = value;
      else if (normalized === "number") fieldMap.number = value;
      else if (normalized === "content") fieldMap.content = value;
    }
  }

  if (apiKey) {
    if (!fieldMap.key) fieldMap.key = apiKey.value;
    if (!fieldMap.service) {
      if (domain) fieldMap.service = capitalizeName(domain);
      else if (emails) fieldMap.service = capitalizeName(emails[0].split("@")[1].split(".")[0]);
    }
    const name = fieldMap.service || apiKey.label || "API Key";
    return { type: "apikey", name, fields: fieldMap };
  }

  if (urlCredMatch) {
    const [, user, pass, host] = urlCredMatch;
    if (user) fieldMap.username = user;
    if (pass) fieldMap.password = pass;
    fieldMap.website = text.match(URL_PATTERN)?.[0] || `https://${host}`;
    return { type: "password", name: capitalizeName(host), fields: fieldMap };
  }

  if (creditCard) {
    fieldMap.number = creditCard;
    const name = fieldMap.cardholder || "Credit Card";
    return { type: "creditcard", name, fields: fieldMap };
  }

  if (browserExport) {
    fieldMap.website = browserExport.url;
    fieldMap.username = browserExport.username;
    fieldMap.password = browserExport.password;
    const host = extractDomain(browserExport.url);
    return { type: "password", name: host ? capitalizeName(host) : "Password", fields: fieldMap };
  }

  if (fieldMap.password || fieldMap.username || fieldMap.website) {
    if (domain && !fieldMap.website) {
      fieldMap.website = text.match(URL_PATTERN)?.[0] || `https://${domain}`;
    }
    if (emails && !fieldMap.username) {
      fieldMap.username = emails[0];
    }
    const name = fieldMap.service || (domain ? capitalizeName(domain) : "Password");
    return { type: "password", name, fields: fieldMap };
  }

  if (separatorCreds) {
    fieldMap.username = separatorCreds.email;
    fieldMap.password = separatorCreds.password;
    if (domain) fieldMap.website = text.match(URL_PATTERN)?.[0] || `https://${domain}`;
    const svc = domain ? capitalizeName(domain) : capitalizeName(separatorCreds.email.split("@")[1].split(".")[0]);
    return { type: "password", name: svc, fields: fieldMap };
  }

  if (inlineCreds) {
    fieldMap.username = inlineCreds.email;
    fieldMap.password = inlineCreds.password;
    if (domain) fieldMap.website = text.match(URL_PATTERN)?.[0] || `https://${domain}`;
    const svc = domain ? capitalizeName(domain) : capitalizeName(inlineCreds.email.split("@")[1].split(".")[0]);
    return { type: "password", name: svc, fields: fieldMap };
  }

  if (domain && singleLine) {
    return {
      type: "password",
      name: capitalizeName(domain),
      fields: { website: text.match(URL_PATTERN)?.[0] || `https://${domain}` },
    };
  }

  if (emails && !fieldMap.password) {
    const passLine = lines.find(
      (l) => !EMAIL_PATTERN.test(l) && !URL_PATTERN.test(l) && !l.includes("://"),
    );
    if (passLine) {
      fieldMap.password = passLine;
    }
    if (domain) {
      fieldMap.website = text.match(URL_PATTERN)?.[0] || `https://${domain}`;
    } else if (emails[0]) {
      fieldMap.website = `https://${emails[0].split("@")[1]}`;
    }
    fieldMap.username = emails[0];
    const svc = domain
      ? capitalizeName(domain)
      : capitalizeName(emails[0].split("@")[1].split(".")[0]);
    return { type: "password", name: svc, fields: fieldMap };
  }

  const hasPersonal = ["fullName", "email", "phone", "address"].some((f) => fieldMap[f]);
  if (hasPersonal || kvPairs.some((p) => /^(full\s*name|phone|address)$/i.test(p.label))) {
    if (emails && !fieldMap.email) fieldMap.email = emails[0];
    const name = fieldMap.fullName || "Personal Info";
    return { type: "personal", name, fields: fieldMap };
  }

  if (text.length > 20) {
    if (fieldMap.key || fieldMap.service) {
      return { type: "apikey", name: fieldMap.service || "API Key", fields: fieldMap };
    }
    return {
      type: "note",
      name: text.split("\n")[0].slice(0, 40) || "Secure Note",
      fields: { content: text },
    };
  }

  return { type: "password", name: text, fields: { username: text } };
}
