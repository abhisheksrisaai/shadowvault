export interface SiteConfig {
  language: string;
  brandName: string;
}

export const siteConfig: SiteConfig = {
  language: "en",
  brandName: "ShadowVault",
};

export interface NavLink {
  label: string;
  href: string;
}

export interface NavigationConfig {
  links: NavLink[];
  ctaText: string;
}

export const navigationConfig: NavigationConfig = {
  links: [],
  ctaText: "",
};

export interface HeroConfig {
  title: string;
  subtitleLine1: string;
  subtitleLine2: string;
  ctaText: string;
}

export const heroConfig: HeroConfig = {
  title: "ShadowVault",
  subtitleLine1: "Secure storage for your digital life.",
  subtitleLine2: "Passwords, keys, cards, notes — all encrypted.",
  ctaText: "Enter Vault",
};

export interface FeatureItem {
  icon: string;
  title: string;
  description: string;
}

export interface FeaturesConfig {
  sectionLabel: string;
  items: FeatureItem[];
}

export const featuresConfig: FeaturesConfig = {
  sectionLabel: "CAPABILITIES",
  items: [
    {
      icon: "Lock",
      title: "Store Passwords",
      description:
        "Keep all your login credentials in one secure place. Never forget a password again.",
    },
    {
      icon: "Key",
      title: "Save API Keys",
      description:
        "Store developer API keys, tokens, and secrets with confidence and easy access.",
    },
    {
      icon: "FileText",
      title: "Secure Notes",
      description:
        "Write and protect sensitive notes, ideas, and confidential information.",
    },
  ],
};

export interface FooterConfig {
  copyright: string;
}

export const footerConfig: FooterConfig = {
  copyright: "\u00A9 2026 ShadowVault. All rights reserved.",
};
