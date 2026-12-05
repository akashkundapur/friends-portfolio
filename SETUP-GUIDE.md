# 🚀 Set up your own portfolio (about 15 minutes)

Hi! 👋 This guide gets your own portfolio website online, for free, with no coding. At the end you will have:

- 🌐 a website at your own address
- ✏️ a simple dashboard where you change everything by clicking
- 📬 (optionally) emails when someone writes to you

Take it one step at a time. Each step ends with **"✅ You should see…"** so you know it worked.
Stuck? Jump to [🆘 Troubleshooting](#-troubleshooting) at the bottom.

> 💡 **Tip:** open Notepad (or any notes app) and keep it next to you. You will copy a few values into it.

---

## 🧰 What you need

Three free accounts. Use the **same email address** everywhere.

| | Account | Link |
|---|---|---|
| 🐙 | GitHub | [github.com/signup](https://github.com/signup) |
| ⚡ | Supabase | [supabase.com](https://supabase.com) → **Start your project** |
| ▲ | Vercel | [vercel.com/signup](https://vercel.com/signup) → **Continue with GitHub** |

---

## 1️⃣ Copy the template to your GitHub 🐙

1. Open the template: <https://github.com/vanshul22/friends-portfolio>
2. Click the **Fork** button (top-right).
3. Click **Create fork**.

✅ **You should see:** a page with *your name*/friends-portfolio at the top.

---

## 2️⃣ Create your database ⚡

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and click **New project**.
2. **Name:** `portfolio`. **Database password:** click **Generate a password** and paste it in your notes. **Region:** the closest to you.
3. Click **Create new project**. Wait about 2 minutes ☕.

✅ **You should see:** your project's dashboard with a left menu.

---

## 3️⃣ Fill the database 🗄️

1. On *your* GitHub copy, open the **`supabase`** folder, then **`setup.sql`**.
2. Click the **Copy raw file** button (two squares, top-right of the file).
3. In Supabase, click **SQL Editor** (left menu) → **New query**, and paste (Ctrl+V).
4. ✍️ **Change line 1:** replace `you@example.com` with **your email**. Keep the quote marks `' '`.
5. Click **Run**. If it asks about a "destructive operation", say yes. It's safe here.

✅ **You should see:** `✅ Your portfolio database is ready!` and your email.

> ❌ *"Please put YOUR email on line 1"* → you skipped the email change. Fix it and press Run again. Running it twice never hurts.

---

## 4️⃣ Copy your keys 🔑

Copy these into your notes:

| Name | Where to find it |
|---|---|
| **Project URL** | Click the **Connect** button at the top of Supabase, copy **Project URL** |
| **Public key** | Left menu → ⚙️ **Settings** → **API Keys** → the **publishable** key |
| **Secret key** | Same page → the **secret** key (click **Reveal**) 🙈 |
| **Your secret code** | Make one up: about 40 random letters and numbers |

> 🙈 **Never share the secret key** or post it anywhere. Older projects call these keys `anon` (public) and `service_role` (secret). Use them the same way.

---

## 5️⃣ Put your site online ▲

1. Go to [vercel.com/new](https://vercel.com/new).
2. Find **friends-portfolio** in the list and click **Import**. (Missing? Click **Adjust GitHub App Permissions** and allow it.)
3. Open **Environment Variables**. Click in the first box and **paste this**, filling in your notes:

   ```
   NEXT_PUBLIC_SUPABASE_URL=<your Project URL>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your public key>
   SUPABASE_SERVICE_ROLE_KEY=<your secret key>
   OWNER_EMAIL=<your email, same as step 3>
   CRON_SECRET=<your secret code>
   ```

4. Click **Deploy** and wait about 2 minutes 🎉.
5. Then open your project → **Settings → Domains**. Copy the address that ends in `.vercel.app` into your notes. This is **your website's address**.

✅ **You should see:** confetti, and a website when you open your address.

> Seeing **"Almost there! Your portfolio needs a few settings"**? A value above is missing or has a typo. Add it in **Settings → Environment Variables**, then redeploy (see the end of this guide).

---

## 6️⃣ Tell Supabase your address 📍

Without this, your login email won't work.

1. In Supabase: **Authentication** (left menu) → **URL Configuration**.
2. **Site URL:** paste your website address (no `/` at the end).
3. **Redirect URLs** → **Add URL**: paste your address followed by `/auth/callback`, like
   `https://my-site.vercel.app/auth/callback`
4. Click **Save changes**.

✅ **You should see:** both addresses listed on the page.

---

## 7️⃣ Log in 🔐

1. Open `your-address/login` in your browser.
2. Type your email and press **Email me a magic link** ✨.
3. Open your email and click the link, **in the same browser**. (First time it may say *"Confirm your signup"*. That's fine, click it.)

✅ **You should see:** your dashboard, with a short welcome wizard. Follow it: name, role, avatar, colour. 🎨

---

## 8️⃣ Lock the door 🚪

One last safety step, once you are logged in:

**Supabase → Authentication → Sign In / Providers →** switch **off** *Allow new users to sign up*.

(Your database already refuses everyone but you. This is just a second lock.)

---

## 9️⃣ Make it yours ✏️

Open your dashboard any time at `your-address/dashboard`. The **Home** page has a **"What do you want to change?"** list. 🎯

- 🧑 **Profile:** name, a glowing "Open to work" badge, bio (start a line with `- ` for a bullet point), resume, social links, fun facts, the scrolling banner
- 🎨 **Avatar & Theme:** your photo or one of 20 cartoon avatars with a background and frame, colours, dark or light (set separately for phones and computers), turn the 3D hero off, hide sections
- 💬 **Testimonials:** kind words from people you've worked or studied with
- 🛠️ **Skills**, 🚀 **Projects** (tap the ✏️ pencil to change a picture, links or tags), 💼 **Experience** (one line = one bullet point), 🎓 **Education**
- 🐙 **Import from GitHub:** type your username and pick repositories to turn into projects
- 📬 **Messages:** everything people send you
- ⚙️ **Settings:** backup, restore, start over

Press **Save** and your website updates in seconds ⚡.

---

## 🔟 Extras (optional, but nice)

### 📬 Get an email for every message

1. Turn on **2-Step Verification** at [myaccount.google.com/security](https://myaccount.google.com/security).
2. Open [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), name it `Portfolio`, press **Create**, and copy the 16 letters (shown only once!).
3. In Vercel → your project → **Settings → Environment Variables**, add `GMAIL_USER` (your Gmail address) and `GMAIL_APP_PASSWORD` (the 16 letters).
4. Redeploy ⬇️.
5. Go to dashboard → **Settings → Send a test email**. It shows exactly what Gmail said, so you know it works. ✅

### 📊 Show your GitHub activity graph

1. Open [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new).
2. Name `portfolio`, expiration 1 year, **Repository access → Public repositories (read-only)**, no extra permissions. **Generate token** and copy it.
3. In Vercel add `GITHUB_TOKEN` = that token. Redeploy ⬇️.

🏅 Your GitHub badges (Pull Shark, YOLO…) show up by themselves in the GitHub section.

🔒 Want to import a **private** repository as a project? Make the token with **Repository access → Only select repositories** (pick the private ones), replace `GITHUB_TOKEN` in Vercel, redeploy, then look in **Import from GitHub**. Visitors see the name and description, but the code link stays hidden.

### 🔎 Show up on Google and look good when shared

Already working: your search title, description, link-preview card, sitemap and `robots.txt` are built from *your* profile and *your* address (even a custom domain). Open `your-address/opengraph-image` to see the card people get when you share your link.

To nudge Google:

1. Open [search.google.com/search-console](https://search.google.com/search-console) → **Add property** → **URL prefix** → type your address.
2. Choose the **HTML tag** method and copy only the code after `content="`.
3. In Vercel add `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` = that code. Redeploy ⬇️, then press **Verify** in Search Console.
4. In Search Console → **Sitemaps**, type `sitemap.xml` and press **Submit**.

⏳ New sites can take days or weeks to appear. Change the starter name "Your Name" first.

### 🔄 Redeploy (needed after changing any setting)

Vercel → your project → **Deployments** → the top one → **⋯** → **Redeploy**.

### ⬆️ Get template updates

On your GitHub copy, if it says *"commits behind"*, click **Sync fork → Update branch**. Vercel updates your site by itself. After an update that adds features, run `setup.sql` again (step 3). It's safe, and your dashboard shows a yellow "Your database needs a quick update" note if you forget.

---

## 🆘 Troubleshooting

| 😕 Problem | ✅ Fix |
|---|---|
| "Almost there! Your portfolio needs a few settings" | A value is missing. Add it in Vercel → **Settings → Environment Variables**, then redeploy. Names must match exactly. |
| "This portfolio is private to edit 🙏" | The email you typed isn't your owner email. Check for typos. |
| The login email doesn't arrive | Check spam. Use the same email as your Supabase account. Supabase's free sender allows only about **2 emails an hour**, so wait a bit. |
| "That sign-in link didn't work" | Open it in the **same browser** you asked from. Use your exact website address (step 6). Links expire, so ask for a new one. |
| "Owner email mismatch" in the dashboard | Run `setup.sql` again with the right email on line 1, and make sure `OWNER_EMAIL` matches. |
| "Couldn't load your data" | Step 3 didn't finish, a key is wrong, or Supabase paused your project (open it at supabase.com and click **Restore**). |
| "Your database needs a quick update" | Run the latest `setup.sql` again in Supabase (step 3). It never overwrites your content. |
| Contact emails don't arrive | Messages are always in **Messages**. Press **Settings → Send a test email** to see Gmail's exact complaint (usually the App Password). |
| A picture won't upload | Pictures under 2 MB (we shrink them for you); resumes must be a PDF under 5 MB. |
| My change isn't showing | Wait a few seconds and refresh. If you changed a *setting*, redeploy. |

Want to run it on your own computer too? The step-by-step is in the [README](README.md#run-it-on-your-computer). 💻

Enjoy your new portfolio! 🎉
