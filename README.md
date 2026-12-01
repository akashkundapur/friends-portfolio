# Portfolio template

A personal portfolio you can edit from a dashboard: no code, no JSON. Fork it, connect your own
free Supabase project, deploy on Vercel, and you have a site that anyone can view but only you can edit.

- **Public site:** hero, about with flip cards, skills (cards or a 3D tag sphere), projects, experience
  and education timeline, a scrolling banner, contact form. Dark and light themes tinted by your accent colour.
- **Owner dashboard** (`/dashboard`): edit everything, reorder by dragging, upload your photo, project
  pictures and resume, preview colours live, export and import a backup.
- **Login:** email magic link, for one owner email only. No passwords.
- **Free to run:** Next.js on Vercel Hobby, Supabase free plan.

## Quick start (on your computer)

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. Until the settings in `.env.local` are filled in, the site shows a
friendly page listing exactly what is missing and where to find it.

### 1. Create the database

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste all of [`supabase/setup.sql`](supabase/setup.sql),
   **change the email on line 1 to yours**, and click **Run**.

It is safe to run again. It never overwrites content you have edited.

### 2. Fill in `.env.local`

| Name | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → **Connect** button at the top → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → **Settings → API Keys** → publishable (or legacy `anon`) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Same page → secret (or legacy `service_role`) key. **Keep it private** |
| `OWNER_EMAIL` | The same email as line 1 of `setup.sql` |
| `CRON_SECRET` | Any long random text: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

Optional: `GMAIL_USER` + `GMAIL_APP_PASSWORD` (contact form emails), `GITHUB_TOKEN`
(contribution heatmap), `NEXT_PUBLIC_SITE_URL` (detected automatically on Vercel).

### 3. Allow the login link

In Supabase, open **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (your Vercel address once deployed)
- **Redirect URLs:** add `http://localhost:3000/auth/callback`
  (and `https://your-site.vercel.app/auth/callback` once deployed)

### 4. Log in and edit

Go to <http://localhost:3000/login>, enter your email, and open the emailed link **in the same
browser**. After your first login, switch off **Authentication → Sign In / Providers → Allow new
users to sign up**.

## Deploying to Vercel

1. Fork this repository on GitHub.
2. At [vercel.com/new](https://vercel.com/new), import your fork.
3. Add the same environment variables as above, then **Deploy**.
4. In Supabase, set the **Site URL** to your Vercel address and add its `/auth/callback` to the
   Redirect URLs. Changing environment variables later needs a **Redeploy**.

To get future updates from the template, press **Sync fork** on GitHub. Vercel redeploys automatically.

## How it is built

| Part | Where |
|---|---|
| Database, security rules, starter content | `supabase/setup.sql` |
| Public page | `app/page.tsx`, `components/sections/` |
| Dashboard | `app/dashboard/`, `components/dashboard/` |
| Owner-only login | `app/login/`, `app/auth/callback/`, `proxy.ts`, `lib/auth.ts` |
| Accent colour into theme | `lib/theme/accent.ts`, `app/globals.css` |
| Settings checks | `lib/env.ts`, `components/setup-screen.tsx` |

**Security model.** Everyone can read the public tables. Only the signed-in user whose email equals the
owner email stored in the database can write (Row Level Security). The database also refuses to create
any account except the owner's and blanks all passwords, so the emailed link is the only way in.

## Commands

```bash
npm run dev        # develop at http://localhost:3000
npm run build      # production build
npm run lint       # check the code
npm run typecheck  # check the types
```
