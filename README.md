# Portfolio template

A personal portfolio you edit from a dashboard: no code, no JSON. Everyone can view your site, and
only you can log in and change it. It runs on free plans (Vercel + Supabase) and takes about 20 minutes.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvanshul22%2Ffriends-portfolio&project-name=my-portfolio&repository-name=my-portfolio&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,OWNER_EMAIL,CRON_SECRET&envDescription=Copy%20these%20from%20your%20Supabase%20project.%20OWNER_EMAIL%20is%20your%20own%20email.&envLink=https%3A%2F%2Fgithub.com%2Fvanshul22%2Ffriends-portfolio%23step-4-copy-your-supabase-keys)

> 🤝 **New to this? Read [SETUP-GUIDE.md](SETUP-GUIDE.md)**, a friendlier walkthrough with a "you should see…" line at every step.

> **The button above is the quick path, but prefer the steps below.** The button makes a *copy* of this
> repository that can no longer receive template updates. Following **Steps 1–7** (fork, then import
> your fork) keeps the **Sync fork** button working.

**What you get**

- A public site: hero with a 3D scene, about with bullet points and flip cards, skills (cards or a 3D tag sphere),
  projects (with an "Active this week" badge), GitHub stats, experience and study timeline, testimonials, a scrolling
  banner and a contact form. Dark and light themes tinted by your accent colour, with a separate default for phones.
  It works on phones.
- A dashboard at `/dashboard`: edit everything, reorder by dragging, upload your photo, project
  pictures and resume, preview colours live, import projects from GitHub, read messages, back up your data.
- Login by emailed link, for one owner email only. No passwords.

---

## How it fits together

| Piece | What it does | Cost |
|---|---|---|
| **GitHub** | Holds your copy of the code | Free |
| **Supabase** | Stores your text, pictures and messages, and handles your login | Free plan |
| **Vercel** | Runs the website at a public address | Free Hobby plan (personal use) |
| **Gmail** *(optional)* | Emails you when someone uses the contact form | Free |

You edit your content at `your-address.vercel.app/dashboard`. You never need to touch the code.

## Before you start

You need three free accounts. **Use the same email address** for Supabase and for the site owner.

| Account | Sign up at | Used for |
|---|---|---|
| GitHub | [github.com/signup](https://github.com/signup) | Your copy of this code |
| Supabase | [supabase.com](https://supabase.com) → **Start your project** | Your database, logins and file storage |
| Vercel | [vercel.com/signup](https://vercel.com/signup) → **Continue with GitHub** | Putting the site online |

Keep a **notes file** open (Notepad is fine). You will copy a few values into it as you go.

## Checklist

- [ ] Step 1. Fork this repository
- [ ] Step 2. Create a Supabase project
- [ ] Step 3. Run the database script
- [ ] Step 4. Copy your Supabase keys
- [ ] Step 5. Put the site online with Vercel
- [ ] Step 6. Tell Supabase your site's address
- [ ] Step 7. Log in
- [ ] *(optional)* Steps 9, 10 and 11: email notifications, the GitHub heatmap, and showing up on Google
- [ ] *(optional)* [Run it on your computer](#run-it-on-your-computer)

---

## Step 1. Make your own copy (fork)

1. Open the template at <https://github.com/vanshul22/friends-portfolio> while signed in to GitHub.
2. Click the **Fork** button in the top-right corner of the page.
3. Leave the defaults and click **Create fork**.

You now have `github.com/YOUR-NAME/friends-portfolio`. Use *your* copy for everything below.

## Step 2. Create the Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and click **New project**.
   (If it asks for an organization, accept the default "Personal" one.)
2. Fill in:
   - **Name:** anything, for example `portfolio`.
   - **Database password:** click **Generate a password** and save it in your notes. You will not need it again for this setup.
   - **Region:** the one closest to you.
   - If a **Data API** option is shown, leave it **enabled**.
3. Click **Create new project** and wait about two minutes until the project dashboard appears.

## Step 3. Create the database tables

1. On your fork on GitHub, open the folder **`supabase`**, then the file **`setup.sql`**.
2. Click the **Copy raw file** icon at the top-right of the file view (it looks like two squares).
3. In Supabase, click **SQL Editor** in the left sidebar, then **New query**.
4. Paste everything (Ctrl+V, or ⌘V on a Mac).
5. **Edit line 1.** Replace `you@example.com` with your email. Keep the quote marks.

   ```sql
   select set_config('portfolio.owner_email', 'priya@gmail.com', false); -- 👈 CHANGE THIS
   ```

6. Click **Run** (bottom-right). If Supabase asks you to confirm a "destructive operation", confirm.
   It is safe on a new project.

You should see a result row saying **✅ Your portfolio database is ready!** with your email.

> If you see *"Please put YOUR email on line 1"*, you did not change the email. Fix line 1 and run again.
> If you see *"invalid configuration parameter name"*, you replaced the wrong word: put your email where `you@example.com` is,
> and leave `'portfolio.owner_email'` exactly as it is.
> Running it again is always safe. It never overwrites your content.

## Step 4. Copy your Supabase keys

You need three values from Supabase, plus one you make up. Put them in your notes file.

| What | Where to find it in Supabase | Looks like |
|---|---|---|
| **Project URL** | Click the **Connect** button at the top of your project, then copy the **Project URL** | `https://abcdefghij.supabase.co` |
| **Public key** | Left sidebar → **Settings** (gear) → **API Keys** → copy the **publishable** key | `sb_publishable_…` |
| **Secret key** | Same page → copy the **secret** key (click **Reveal**) | `sb_secret_…` |
| **Your own secret code** | You make this up (see below) | `9f3a…` (40+ letters and numbers) |

> Older projects show **anon** and **service_role** keys instead. They work the same: use `anon` as the
> public key and `service_role` as the secret key.
>
> **The secret key gives full access to your database. Never post it, screenshot it, or commit it.**

**Making your own secret code (`CRON_SECRET`).** Any long random text works. The easiest way: type about
40 random letters and numbers yourself. If you have Node.js installed, this makes a good one:
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
It protects the daily job that stops your free database from going to sleep.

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

   Do **not** add `NEXT_PUBLIC_SITE_URL`; Vercel works out the address itself.
5. Click **Deploy** and wait one to two minutes until you see the confetti.
6. **Find your permanent address.** Open your project in Vercel → **Settings → Domains**. The address ending in
   `.vercel.app` listed there (for example `https://friends-portfolio.vercel.app`) is the one to use. Put it in your notes.

If you see an **"Almost there! Your portfolio needs a few settings"** page, a value is missing or
misspelled. Add it under your Vercel project's **Settings → Environment Variables**, then redeploy
(see *Changing a setting later* below).

## Step 6. Tell Supabase your site's address

Without this, the login link in your email will not work.

1. In Supabase, click **Authentication** in the left sidebar, then **URL Configuration**.
2. **Site URL:** paste your Vercel address from step 5, for example `https://friends-portfolio.vercel.app`
   (no slash at the end).
3. Under **Redirect URLs**, click **Add URL** and paste your address followed by `/auth/callback`:

   ```
   https://friends-portfolio.vercel.app/auth/callback
   ```

4. Click **Save changes**.

> From now on, always open your site and log in using **exactly this address**. A different address
> (such as one ending in a long code) will make the login link fail.

## Step 7. Log in and make it yours

1. Go to `https://your-address.vercel.app/login`.
2. Type the owner email and click **Email me a magic link**.
3. Open your inbox and click the link **in the same browser** you started in. Check spam if it takes more than a minute.
   The very first email may be titled **"Confirm your signup"**. That is normal: click the link in it.
4. The dashboard opens with a short setup wizard: your name, role, avatar, colour, and optionally importing
   projects from GitHub.

**Then, once:** in Supabase open **Authentication → Sign In / Providers** and switch **off** *Allow new users to sign up*.
(The database already refuses every account but yours, so this is a second lock.)

Your editor is always at `your-address.vercel.app/dashboard`. On the public site, the small ✏️ in the footer leads to the login.

## Step 8. What to do in the dashboard

Open **Home → "What do you want to change?"** for shortcuts. In short:

| You want to change | Go to |
|---|---|
| Name, role, location, and the glowing "Open to work" badge | **Profile** → *About you* |
| The big numbers beside your bio (Projects, Skills, Achievements, years of experience) | **Profile** → *Numbers on your About section*. Leave a box empty to count automatically, type your own number to replace it, or `0` to hide that tile. |
| Bio, with bullet points | **Profile** → *About you* → Bio. Start a line with `- ` (a dash and a space) for each bullet. Best: a short intro, then 3 to 6 bullets. It counts characters for you (reads best under 600, limit 1,500). |
| Resume PDF | **Profile** → *Resume* |
| GitHub, LinkedIn, X links | **Profile** → *Social links* |
| Fun facts (the flip cards) | **Profile** → *Fun facts* |
| The scrolling banner | **Profile** → *Scrolling banner* |
| Photo or one of 20 cartoon avatars, its background colour and frame shape | **Avatar & Theme** (with a live preview) |
| Accent colour, and dark or light for computers and for phones separately | **Avatar & Theme** |
| Turn the 3D hero off, or hide a whole section | **Avatar & Theme** → *Hero background* and *Sections on your site* |
| Kind words from other people | **Testimonials** (a name, role, quote and optional photo each) |
| Skills, and how they look | **Skills**, and *Skills style* in **Avatar & Theme** |
| Project picture, live link, code link, tags | **Projects** → tap the pencil |
| Bring projects in from GitHub | **Import from GitHub** (type your username once) |
| Jobs, with a bullet point per line | **Experience** → pencil |
| Schools and courses | **Education** |
| Messages from your contact form | **Messages** |
| Backup, restore, start over | **Settings** |

Every **Save** updates your public site within seconds.

## Step 9. Optional: get contact messages by email

Messages always appear in your dashboard's **Messages** tab. To also get an email for each one (and to send
the visitor a short "thanks, I got it"):

1. Open [myaccount.google.com/security](https://myaccount.google.com/security) and make sure **2-Step Verification** is **On**.
2. Open [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
   (App passwords need 2-Step Verification, and are unavailable with work or school accounts.)
3. Type an app name such as `Portfolio` and click **Create**.
4. Copy the 16-letter password Google shows. **It is shown only once.** Spaces don't matter.
5. In Vercel, open your project → **Settings → Environment Variables** and add:
   - `GMAIL_USER` = your Gmail address
   - `GMAIL_APP_PASSWORD` = the 16 letters
6. Redeploy (see below).

The dashboard shows an "Email not set up yet" note until both are in place.

**Check that it works.** Open **Settings → Email notifications** and press **Send a test email**. It tells you exactly
what Gmail said, in plain words. This matters because the contact form never shows email problems to visitors: the
message is always saved in **Messages** either way. The most common fix is a wrong or retyped app password; make a new
one and update `GMAIL_APP_PASSWORD`, then redeploy.

## Step 10. Optional: GitHub contribution heatmap

The GitHub stats and language chart work without any setup. The heatmap of your daily activity needs a read-only token:

1. Open [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new).
2. **Token name:** `portfolio`. **Expiration:** 1 year (put a reminder in your calendar).
3. **Repository access:** choose **Public repositories (read-only)**. Do not tick any extra permissions.
4. Click **Generate token** and copy it. It is shown once.
5. In Vercel, **Settings → Environment Variables**, add `GITHUB_TOKEN` = the token, then redeploy.

The token also stops GitHub from rate-limiting your site. Don't forget to type your GitHub username in the
dashboard under **Import from GitHub**.

**GitHub achievements.** The badges on your GitHub profile (Pull Shark, YOLO, Quickdraw and so on) appear in the
GitHub section automatically. GitHub has no official feature for sharing them, so the site reads your public profile
page once an hour. If you have none, or GitHub ever changes that page, the box simply doesn't show.

**Importing private repositories (optional).** The public site and its stats only ever use public repositories. To
also *import* a private repository as a project, make the token able to see it:

1. Create the token as above, but under **Repository access** choose **Only select repositories** and pick the private
   ones (or **All repositories**). Leave permissions alone: read-only access to basic repository information is
   included automatically.
2. Replace `GITHUB_TOKEN` in Vercel with the new token and redeploy.
3. Open **Import from GitHub**. Private repositories now appear with an amber **private** label.

**Not showing up?** Open **Import from GitHub**: a **GitHub token** line at the top says what GitHub reports
about your token (not set, rejected, belongs to another account, or accepted but sees no private repositories) and what
to change. The two usual causes are a token created with *Public repositories* access, and forgetting to **Redeploy**
after replacing it. For a repository owned by an organisation, choose that organisation as the token's **Resource
owner** (it may need an organisation admin's approval). Organisation repositories appear with the organisation's name
in front.

A private project shows its name, description and tags on your site, but its code link is hidden, because visitors
couldn't open it. Think before importing: anything in the description becomes public. The token can only *read*, and
the site never changes anything on GitHub.

## Step 11. Optional: get found on Google and look good when shared

**This already works with no setup.** The site builds its search title, description, link-preview card, sitemap
and `robots.txt` from *your* name, role, bio, colour and address, and it follows your address automatically
(including a custom domain). Edit your profile in the dashboard and they update by themselves.

To check the share card, open `https://your-address/opengraph-image`. That picture is what WhatsApp, LinkedIn, X and
Slack show when someone pastes your link. (Those apps remember old previews for a while; changing your name
may take a day to show up there.)

To make Google notice your site sooner:

1. Open [search.google.com/search-console](https://search.google.com/search-console) and click **Add property**.
2. Choose **URL prefix** and type your address, for example `https://your-address.vercel.app`. Click **Continue**.
3. Pick the **HTML tag** method. Copy only the code after `content="` (it looks like `AbC123…`), not the whole tag.
4. In Vercel (**Settings → Environment Variables**) add `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` = that code,
   then redeploy. Back in Search Console, click **Verify**.
5. In Search Console open **Sitemaps**, type `sitemap.xml` and click **Submit**.

Google can take days to a few weeks to list a brand-new site. The default starter name ("Your Name") is
deliberately not advertised, so edit your profile first.

## Optional: a lighter, faster site (no 3D)

The hero's 3D scene is the heaviest part of the site. It is only used on computers with a graphics card, and it is
only loaded once a visitor moves the mouse, taps or scrolls (or after 5 quiet seconds), so it never slows down the first
view. Phones get a soft glow instead. If you would rather have the fastest possible site, open **Dashboard → Avatar &
Theme → Hero background** and choose **Soft glow** (no redeploy needed). To turn it off for everyone with a setting
instead, add `NEXT_PUBLIC_HERO_3D` = `off` in Vercel and redeploy. To preview either version without changing
anything, add `?3d=on` or `?3d=off` to the end of your site's address.

---

## Changing a setting later

Vercel only reads settings when it builds. After adding or editing a variable:
**your project → Deployments → the top deployment → ⋯ (three dots) → Redeploy**.

## Using your own domain (optional)

1. In Vercel: your project → **Settings → Domains** → add your domain and follow the instructions.
2. In Supabase (**Authentication → URL Configuration**): change the **Site URL** to the new domain and add
   `https://your-domain.com/auth/callback` to **Redirect URLs**.
3. Log in from the new address from then on.

Your search title, link-preview card, sitemap and `robots.txt` switch to the new domain by themselves after the
next deploy. If they don't (for example the site is not on Vercel), add `NEXT_PUBLIC_SITE_URL` = `https://your-domain.com`
in Vercel and redeploy. If you added the old address to Google Search Console, add the new one there too.

## Getting future updates of this template

1. Open your fork on GitHub.
2. If it says *"This branch is N commits behind"*, click **Sync fork → Update branch**.
3. Vercel rebuilds by itself within a minute. Your content is in Supabase, so nothing you wrote is touched.
4. **Run `supabase/setup.sql` again (Step 3) after an update that adds features.** It is always safe to re-run and only
   adds things. If you forget, your dashboard shows a yellow **"Your database needs a quick update"** note, and the new
   options simply don't save until you do it. Your existing site keeps working in the meantime.

## Your free database never falls asleep

Supabase pauses free projects that are idle for a week. A small job (`vercel.json`) pings your site once a day to
prevent that. It uses your `CRON_SECRET`, and you can find it under **Cron Jobs** in your Vercel project's settings.
If you ever see a *paused* message, open your project at supabase.com and click **Restore**.

---

## Run it on your computer

**You do not need this to have a working portfolio.** Use it if you want to preview code changes before they go
online, or just to tinker. Your computer and your live site share **the same Supabase database**, so anything you
edit in the dashboard on one shows up on the other.

### What to install first

1. **Node.js** (the "LTS" version): [nodejs.org](https://nodejs.org). Run the installer, accept the defaults, then
   close and reopen your terminal. Check it worked: `node -v` should print `v20.9` or higher (22 is best).
2. **A code editor** such as [VS Code](https://code.visualstudio.com) (free) to edit the settings file.
3. **Git** ([git-scm.com](https://git-scm.com)), only if you want to download with `git clone`. Otherwise use the
   **Download ZIP** option below.

### Steps

1. **Get the code.** On your fork on GitHub, click the green **Code** button, then either:
   - **Download ZIP**, and unzip it somewhere easy, or
   - copy the HTTPS address and run `git clone https://github.com/YOUR-NAME/friends-portfolio.git`.
2. **Open a terminal in that folder.**
   - *Windows:* open the folder in File Explorer, click the address bar, type `cmd`, press Enter.
   - *Mac:* right-click the folder → **New Terminal at Folder**.
   - *VS Code:* **File → Open Folder…**, then **Terminal → New Terminal**.
3. **Install the pieces** (takes 1–3 minutes):

   ```bash
   npm install
   ```

4. **Create your settings file.** In the same terminal:

   | Where | Command |
   |---|---|
   | Windows Command Prompt (`cmd`) | `copy .env.example .env.local` |
   | Windows PowerShell | `Copy-Item .env.example .env.local` |
   | Mac, Linux, or Git Bash | `cp .env.example .env.local` |

   Or do it by hand: duplicate the file `.env.example` in your editor and name the copy `.env.local`.
5. **Fill it in.** Open `.env.local` and complete these five lines with the values from your notes (Step 4).
   One `NAME=value` per line, no spaces around `=`, no quote marks:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefghij.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxx
   SUPABASE_SERVICE_ROLE_KEY=sb_secret_xxxxxxxxxxxx
   OWNER_EMAIL=priya@gmail.com
   CRON_SECRET=9f3a1c...
   ```

   Leave the other lines empty. `.env.local` is never uploaded to GitHub.
6. **Let Supabase send you to your computer after login.** In Supabase → **Authentication → URL Configuration**,
   add this under **Redirect URLs** (keep the Vercel one too):

   ```
   http://localhost:3000/auth/callback
   ```

   *(If you have not put the site online yet and only use your computer, set the **Site URL** to
   `http://localhost:3000` as well.)*
7. **Start it:**

   ```bash
   npm run dev
   ```

   Wait for a line saying `Ready`, then open <http://localhost:3000>.
8. **Log in** at <http://localhost:3000/login> with your owner email, and open the emailed link in the same browser.
9. **Stop it** with **Ctrl+C** in the terminal. After you change `.env.local`, stop and start it again.

### If something goes wrong on your computer

| What you see | What to do |
|---|---|
| The page says **"Almost there! Your portfolio needs a few settings"** | `.env.local` is missing, misnamed, or a value is empty. It must be named exactly `.env.local` and sit next to `package.json`. Then stop and restart. |
| Windows says **"running scripts is disabled"** when you run `npm` | Use Command Prompt (`cmd`) instead of PowerShell, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once and reopen PowerShell. |
| **"Port 3000 is already in use"** | Run `npm run dev -- -p 3001` and use `http://localhost:3001` instead. Also add `http://localhost:3001/auth/callback` to Redirect URLs in Supabase. |
| `npm install` fails, or you see **"Unsupported engine"** | Your Node.js is too old. Install the current LTS version from nodejs.org and try again. |
| The login link opens a broken page | The link must open in the **same browser**, and its address must match a Redirect URL in Supabase. |
| You edited code but see no change | Save the file, wait a second, and refresh. If it still shows the old page, stop and restart `npm run dev`. |

---

## Something not working?

| What you see | What to do |
|---|---|
| **"Almost there! Your portfolio needs a few settings"** | A value is missing. Add it in Vercel (**Settings → Environment Variables**) and redeploy. Spelling must match exactly. |
| **The Vercel build failed** | Open the failed deployment and read the red lines in the log. The most common cause is a typo in a variable name. Fix it and redeploy. |
| **"This portfolio is private to edit 🙏"** | The email you typed is not `OWNER_EMAIL`. Check there are no typos or spaces. |
| **The login email never arrives** | Look in spam. Use the same email as your Supabase account. Supabase's free email sender allows only about **2 emails per hour**, so wait before trying again. |
| **"That sign-in link didn't work"** | Open the link in the **same browser** you requested it in. Log in from the exact address you gave Supabase (Step 6, no extra slash). Links expire, so request a new one. |
| **"Owner email mismatch" warning in the dashboard** | The email in the database differs from `OWNER_EMAIL`. Fix line 1 of `setup.sql`, run it again in Supabase, and make `OWNER_EMAIL` match. |
| **"Couldn't load your data"** | Step 3 was not run or failed, the keys are wrong, or the project is paused (**Restore** it on supabase.com). |
| **Image or resume upload fails** | Pictures must be under 2 MB (they are shrunk for you), resumes must be a PDF under 5 MB. |
| **GitHub import says the request limit was reached** | Add a `GITHUB_TOKEN` (Step 10). |
| **Contact messages don't reach your inbox** | They are always in the dashboard's **Messages** tab. For email, go to **Settings → Send a test email**: it shows Gmail's exact complaint. Then check Step 9, and look in spam. |
| **"Your database needs a quick update"** in the dashboard | Run the latest `supabase/setup.sql` again in Supabase's SQL Editor (Step 3, with your email on line 1). It never overwrites your content. |
| **Changes don't show on the site** | Give it a few seconds and refresh. If a *setting* changed, you need to redeploy. |
| **Everything vanished after a mistake** | **Dashboard → Settings → Import JSON** restores a backup you exported earlier. Export one now and then. |

## Words you may meet

- **Fork:** your own copy of someone else's code on GitHub.
- **Environment variable:** a named setting (like `OWNER_EMAIL`) that the site reads when it is built.
- **Deploy / Redeploy:** build and publish the site. Redeploy after changing a setting.
- **Magic link:** a one-time login link sent to your email, instead of a password.

## How it is built

| Part | Where |
|---|---|
| Database, security rules, starter content | `supabase/setup.sql` |
| Public page | `app/page.tsx`, `components/sections/` |
| 3D hero | `components/3d/` |
| Dashboard | `app/dashboard/`, `components/dashboard/` |
| Owner-only login | `app/login/`, `app/auth/callback/`, `proxy.ts`, `lib/auth.ts` |
| Contact form and email | `lib/contact/`, `lib/email/`, `lib/actions/contact.ts` |
| GitHub data | `lib/github/` |
| Daily keep-alive | `app/api/keep-alive/`, `vercel.json` |
| Accent colour into theme | `lib/theme/accent.ts`, `app/globals.css` |
| Settings checks | `lib/env.ts`, `components/setup-screen.tsx` |

**Security model.** Everyone can read the public tables. Only the signed-in user whose email equals the owner
email stored in the database can write (Row Level Security). The database also refuses to create any account
except the owner's and blanks all passwords, so the emailed link is the only way in.

**Commands:** `npm run dev` (develop), `npm run build` (production build), `npm run lint`, `npm run typecheck`.
