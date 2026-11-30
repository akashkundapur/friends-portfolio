/**
 * Every environment variable the template understands, with plain-language help.
 * Used by the setup screen so a missing value never turns into a crash.
 */
export type EnvVarInfo = {
  name: string;
  required: boolean;
  what: string;
  where: string;
};

export const ENV_VARS: EnvVarInfo[] = [
  {
    name: "NEXT_PUBLIC_SUPABASE_URL",
    required: true,
    what: "The address of your Supabase project.",
    where: "Supabase → Project Settings → Data API → Project URL",
  },
  {
    name: "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    required: true,
    what: "The public key. Safe to expose; your database rules protect your data.",
    where: "Supabase → Project Settings → API Keys → anon (or “publishable”) key",
  },
  {
    name: "SUPABASE_SERVICE_ROLE_KEY",
    required: true,
    what: "The secret server key. Never share it.",
    where: "Supabase → Project Settings → API Keys → service_role (or “secret”) key",
  },
  {
    name: "OWNER_EMAIL",
    required: true,
    what: "The only email allowed to edit this portfolio.",
    where: "Your own email: the same one you put on line 1 of setup.sql",
  },
  {
    name: "CRON_SECRET",
    required: true,
    what: "Protects the daily job that stops your free database from pausing.",
    where: "Make up any long random text (30+ letters and numbers)",
  },
  {
    name: "NEXT_PUBLIC_SITE_URL",
    required: false,
    what: "Your site's address. Detected automatically on Vercel.",
    where: "e.g. https://yourname.vercel.app",
  },
  {
    name: "GMAIL_USER",
    required: false,
    what: "Gmail address that sends contact form notifications.",
    where: "Your Gmail address",
  },
  {
    name: "GMAIL_APP_PASSWORD",
    required: false,
    what: "A special 16-letter password just for this site.",
    where: "Google Account → Security → 2-Step Verification → App passwords",
  },
  {
    name: "GITHUB_TOKEN",
    required: false,
    what: "Shows your contribution heatmap and avoids GitHub rate limits.",
    where: "GitHub → Settings → Developer settings → Fine-grained tokens (public repos, read-only)",
  },
];

function isSet(name: string): boolean {
  return Boolean(process.env[name]?.trim());
}

/** Required variables that are not set. Server-side only. */
export function getMissingEnv(): EnvVarInfo[] {
  return ENV_VARS.filter((v) => v.required && !isSet(v.name));
}

/** Optional variables that are not set. Server-side only. */
export function getMissingOptionalEnv(): EnvVarInfo[] {
  return ENV_VARS.filter((v) => !v.required && !isSet(v.name));
}

export function isEmailConfigured(): boolean {
  return isSet("GMAIL_USER") && isSet("GMAIL_APP_PASSWORD");
}

/** The public address of the site, without a trailing slash. */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = explicit || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
