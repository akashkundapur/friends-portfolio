# Portfolio template

A personal portfolio you edit from a dashboard: no code, no JSON. Everyone can view your site, and
only you can log in and change it. Free to run (Vercel + Supabase free plans). Setup takes about
20 minutes.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvanshul22%2Ffriends-portfolio&project-name=my-portfolio&repository-name=my-portfolio&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,OWNER_EMAIL,CRON_SECRET&envDescription=Copy%20these%20from%20your%20Supabase%20project.%20OWNER_EMAIL%20is%20your%20own%20email.&envLink=https%3A%2F%2Fgithub.com%2Fvanshul22%2Ffriends-portfolio%23step-4-copy-your-supabase-keys)

> **The button above is the quick path, but prefer the steps below.** The button makes a *copy* of this
> repository that can no longer receive template updates. Following **Steps 1–7** (fork, then import
> your fork) keeps the **Sync fork** button working.

**What you get**

- A public site: hero, about with flip cards, skills (cards or a 3D tag sphere), projects, GitHub
  stats, experience timeline, scrolling banner and a contact form. Dark and light themes tinted by
  your accent colour.
- A dashboard at `/dashboard`: edit everything, reorder by dragging, upload your photo, project
  pictures and resume, preview colours live, import projects from GitHub, read messages, back up
  your data.
- Login by emailed link, for one owner email only. No passwords.

---

## Before you start

You need three free accounts. Use the **same email address** for Supabase and for the site owner.

| Account | Sign up at | Used for |
|---|---|---|
| GitHub | [github.com/signup](https://github.com/signup) | Your copy of this code |
| Supabase | [supabase.com](https://supabase.com) → **Start your project** | Your database, logins and file storage |
| Vercel | [vercel.com/signup](https://vercel.com/signup) → **Continue with GitHub** | Putting the site online (the free **Hobby** plan is for personal, non-commercial use) |

Optional: a Gmail address (contact form emails) and a GitHub token (contribution heatmap). Steps 9 and 10.

---

## Step 1. Make your own copy (fork)

1. Open this repository on GitHub while signed in.
2. Click the **Fork** button in the top-right corner of the page.
3. Leave the defaults and click **Create fork**.

You now have `github.com/YOUR-NAME/friends-portfolio`. Use *your* copy for everything below.

## Step 2. Create the Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and click **New project**.
2. Fill in:
   - **Name:** anything, for example `portfolio`.
   - **Database password:** click **Generate a password** and save it somewhere. You will not need it again for this setup.
   - **Region:** the one closest to you.
3. Click **Create new project** and wait about two minutes until the dashboard appears.

## Step 3. Create the database tables

1. On your fork on GitHub, open the folder **`supabase`**, then the file **`setup.sql`**.
2. Click the **Copy raw file** icon at the top-right of the file view (it looks like two squares).
3. In Supabase, click **SQL Editor** in the left sidebar, then **New query**.
4. Paste everything (Ctrl+V).
5. **Edit line 1.** Replace `you@example.com` with your email. Keep the quote marks.

   ```sql
   select set_config('portfolio.owner_email', 'priya@gmail.com', false); -- 👈 CHANGE THIS
   ```

6. Click **Run** (bottom-right). If Supabase asks you to confirm a "destructive operation", confirm. It is safe on a new project.

You should see a result row saying **✅ Your portfolio database is ready!** with your email.

> If you see *"Please put YOUR email on line 1"*, you did not change the email. Fix line 1 and run again.
> Running it again is always safe. It never overwrites your content.

## Step 4. Copy your Supabase keys

You need three values. Keep them in a notes file for the next step.

| What | Where to find it in Supabase | Looks like |
|---|---|---|
| **Project URL** | Click the **Connect** button at the top of your project, then copy the **Project URL** | `https://abcdefghij.supabase.co` |
| **Public key** | Left sidebar → **Settings** (gear) → **API Keys** → copy the **publishable** key | `sb_publishable_…` |
| **Secret key** | Same page → copy the **secret** key (use **Reveal**) | `sb_secret_…` |

> Older projects show **anon** and **service_role** keys instead. They work the same: use `anon` as the
> public key and `service_role` as the secret key.
>
> **The secret key gives full access to your database. Never post it, screenshot it, or commit it.**

You also need a **secret code of your own** (`CRON_SECRET`). Any long random text works. To make one,
open a terminal and run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`, or mash 40 random
letters and numbers.

## Step 5. Put the site online with Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Under **Import Git Repository**, find **friends-portfolio** (your fork) and click **Import**.
   If it is missing, click **Adjust GitHub App Permissions** and allow that repository.
3. Leave **Framework Preset** as **Next.js** and everything else as it is.
4. Open the **Environment Variables** section and add these five. Tip: click into the first
   **Key** box and paste the whole block, and Vercel fills in all the rows.

   ```
   NEXT_PUBLIC_SUPABASE_URL=<Project URL from step 4>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key from step 4>
   SUPABASE_SERVICE_ROLE_KEY=<secret key from step 4>
   OWNER_EMAIL=<the same email you put on line 1 of setup.sql>
   CRON_SECRET=<your own secret code from step 4>
   ```

5. Click **Deploy** and wait one to two minutes. When the confetti appears, click the preview picture to
   open your site, or copy the address. It looks like `https://friends-portfolio-xxxx.vercel.app`.

If you see an **"Almost there! Your portfolio needs a few settings"** page, a value is missing or
misspelled. Add it under your Vercel project's **Settings → Environment Variables**, then redeploy
(see *Changing a setting later* below).

## Step 6. Tell Supabase your site's address

Without this, the login link in your email will not work.

1. In Supabase, click **Authentication** in the left sidebar, then **URL Configuration**.
2. **Site URL:** paste your Vercel address, for example `https://friends-portfolio-xxxx.vercel.app` (no slash at the end).
3. Under **Redirect URLs**, click **Add URL** and paste your address followed by `/auth/callback`:

   ```
   https://friends-portfolio-xxxx.vercel.app/auth/callback
   ```

4. Click **Save changes**.

## Step 7. Log in and make it yours

1. Go to `https://your-address.vercel.app/login`.
2. Type the owner email and click **Email me a magic link**.
3. Open your inbox and click the link **in the same browser** you started in. Check spam if it takes more than a minute.
4. The dashboard opens with a short setup wizard: your name, role, avatar, colour, and optionally importing
   projects from GitHub.

**Then, once:** in Supabase open **Authentication → Sign In / Providers** and switch **off** *Allow new users to sign up*.
(The database also refuses every account but yours, so this is a second lock.)

Your editor is always at `your-address.vercel.app/dashboard`. On the public site, the small ✏️ in the footer leads to the login.

## Step 8. What to do in the dashboard

Open **Home → "What do you want to change?"** for shortcuts. In short:

| You want to change | Go to |
|---|---|
| Name, role, bio, location | **Profile** → *About you* |
| Resume PDF | **Profile** → *Resume* |
| GitHub, LinkedIn, X links | **Profile** → *Social links* |
| Fun facts (the flip cards) | **Profile** → *Fun facts* |
| The scrolling banner | **Profile** → *Scrolling banner* |
| Photo or cartoon avatar, colour, dark or light | **Avatar & Theme** (with a live preview) |
| Skills, and how they look | **Skills**, and *Skills style* in **Avatar & Theme** |
| Project picture, live link, code link, tags | **Projects** → tap the pencil |
| Bring projects in from GitHub | **Import from GitHub** (type your username once) |
| Jobs, with a bullet point per line | **Experience** → pencil |
| Schools and courses | **Education** |
| Messages from your contact form | **Messages** |
| Backup, restore, start over | **Settings** |

Every **Save** updates your public site within seconds.

## Step 9. Optional: get contact messages by email

Messages always appear in your dashboard's **Messages** tab. To also get an email for each one:

1. Open [myaccount.google.com/security](https://myaccount.google.com/security) and make sure **2-Step Verification** is **On**.
2. Open [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
   (App passwords need 2-Step Verification, and are unavailable with work or school accounts.)
3. Type an app name such as `Portfolio` and click **Create**.
4. Copy the 16-letter password Google shows. **It is shown only once.** Remove the spaces.
5. In Vercel, open your project → **Settings → Environment Variables** and add:
   - `GMAIL_USER` = your Gmail address
   - `GMAIL_APP_PASSWORD` = the 16 letters
6. Redeploy (see below).

## Step 10. Optional: GitHub contribution heatmap

The GitHub stats and language chart work without any setup. The heatmap of your daily activity needs a read-only token:

1. Open [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new).
2. **Token name:** `portfolio`. **Expiration:** 1 year (put a reminder in your calendar).
3. **Repository access:** choose **Public repositories (read-only)**. Do not tick any extra permissions.
4. Click **Generate token** and copy it. It is shown once.
5. In Vercel, **Settings → Environment Variables**, add `GITHUB_TOKEN` = the token, then redeploy.

The token also stops GitHub from rate-limiting your site.

---

## Changing a setting later

Vercel only reads settings when it builds. After adding or editing a variable:
**your project → Deployments → the top deployment → ⋯ (three dots) → Redeploy**.

## Getting future updates of this template

1. Open your fork on GitHub.
2. If it says *"This branch is N commits behind"*, click **Sync fork → Update branch**.
3. Vercel rebuilds by itself within a minute. Your content is in Supabase, so nothing you wrote is touched.

## Your free database never falls asleep

Supabase pauses free projects that are idle for a week. This site calls itself once a day to prevent it (that is what
`CRON_SECRET` is for). If you ever see a *paused* message, open your project at supabase.com and click **Restore**.

---

## Run it on your computer (optional)

You need [Node.js](https://nodejs.org) 20.9 or newer and [Git](https://git-scm.com).

```bash
git clone https://github.com/YOUR-NAME/friends-portfolio.git
cd friends-portfolio
npm install
```

Create your settings file. In **Git Bash, Mac or Linux**:

```bash
cp .env.example .env.local
```

In **Windows PowerShell**:

```powershell
Copy-Item .env.example .env.local
```

Open `.env.local`, fill in the five values from Step 5 (one `NAME=value` per line, no spaces around `=`), then:

```bash
npm run dev
```

Open <http://localhost:3000>. For the login link to work here, also add `http://localhost:3000/auth/callback` to
**Redirect URLs** in Supabase (Step 6). `.env.local` is never uploaded to GitHub.

---

## Something not working?

| What you see | What to do |
|---|---|
| **"Almost there! Your portfolio needs a few settings"** | A value is missing. Add it in Vercel (**Settings → Environment Variables**) and redeploy. Spelling must match exactly. |
| **"This portfolio is private to edit 🙏"** | The email you typed is not `OWNER_EMAIL`. Check there are no typos or spaces. |
| **The login email never arrives** | Look in spam. Use the same email as your Supabase account. Supabase's free email sender allows only about **2 emails per hour**, so wait before trying again. |
| **"That sign-in link didn't work"** | Open the link in the **same browser** you requested it in. Check Step 6 (Site URL and Redirect URL, exact address, no extra slash). Links expire, so request a new one. |
| **"Owner email mismatch" warning in the dashboard** | The email in the database differs from `OWNER_EMAIL`. Fix line 1 of `setup.sql`, run it again in Supabase, and make `OWNER_EMAIL` match. |
| **"Couldn't load your data"** | Step 3 was not run or failed, the keys are wrong, or the project is paused (**Restore** it on supabase.com). |
| **Image or resume upload fails** | Pictures must be under 2 MB (they are shrunk for you), resumes must be a PDF under 5 MB. |
| **GitHub import says the request limit was reached** | Add a `GITHUB_TOKEN` (Step 10). |
| **Changes don't show on the site** | Give it a few seconds and refresh. If a *setting* changed, you need to redeploy. |

## How it is built

| Part | Where |
|---|---|
| Database, security rules, starter content | `supabase/setup.sql` |
| Public page | `app/page.tsx`, `components/sections/` |
| Dashboard | `app/dashboard/`, `components/dashboard/` |
| Owner-only login | `app/login/`, `app/auth/callback/`, `proxy.ts`, `lib/auth.ts` |
| Accent colour into theme | `lib/theme/accent.ts`, `app/globals.css` |
| GitHub data | `lib/github/` |
| Settings checks | `lib/env.ts`, `components/setup-screen.tsx` |

**Security model.** Everyone can read the public tables. Only the signed-in user whose email equals the owner
email stored in the database can write (Row Level Security). The database also refuses to create any account
except the owner's and blanks all passwords, so the emailed link is the only way in.

**Commands:** `npm run dev` (develop), `npm run build` (production build), `npm run lint`, `npm run typecheck`.
