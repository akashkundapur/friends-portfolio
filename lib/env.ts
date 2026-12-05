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
    where: "Supabase → your project → “Connect” button at the top → Project URL",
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
    name: "NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION",
    required: false,
    what: "Lets you prove to Google that this site is yours (Search Console).",
    where: "Google Search Console → add your site → HTML tag → the code after content=",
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

/**
 * Picks the address a sign-in link should return to. The request's Origin header is
 * attacker-controllable, so it is only used when it matches an address this deployment
 * owns; anything else falls back to the configured site URL.
 */
export function getTrustedOrigin(requestOrigin: string | null): string {
  const owned = [
    getSiteUrl(),
    // Set by Vercel itself, not by the visitor.
    ...[
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
      process.env.VERCEL_BRANCH_URL,
      process.env.VERCEL_URL,
    ]
      .filter(Boolean)
      .map((host) => `https://${host}`),
  ];
  const isLocalDev =
    process.env.NODE_ENV !== "production" &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(requestOrigin ?? "");

  return requestOrigin && (owned.includes(requestOrigin) || isLocalDev)
    ? requestOrigin
    : getSiteUrl();
}

/**
 * Turns whatever someone typed ("my-site.com", "https://my-site.com/", "http://localhost:3000/x")
 * into a clean origin like "https://my-site.com", or null when it is not an address at all.
 * A missing "https://" is added, and paths, queries and trailing slashes are dropped.
 */
export function normalizeSiteUrl(input: string | undefined | null): string | null {
  const text = input?.trim();
  if (!text) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * The public address of the site, without a trailing slash. Every SEO output (page address,
 * sitemap, robots, share image links, structured data) is built from this, so it always
 * matches the visitor's own site. Order: NEXT_PUBLIC_SITE_URL, then the domain Vercel gives
 * this project (a custom domain if one is attached), then localhost for local development.
 */
export function getSiteUrl(): string {
  return (
    normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeSiteUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    "http://localhost:3000"
  );
}
