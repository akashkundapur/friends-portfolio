select set_config('portfolio.owner_email', 'you@example.com', false); -- 👈 replace ONLY you@example.com with your email. Leave 'portfolio.owner_email' exactly as it is.

-- =============================================================================
-- Portfolio database setup
--
-- How to use: Supabase → SQL Editor → New query → paste this whole file →
-- change the email on line 1 → click "Run".
--
-- Safe to run again at any time. It never overwrites content you have edited.
-- Re-running with a different email on line 1 moves ownership to that email.
-- =============================================================================

do $$
declare
  v_email text := lower(trim(current_setting('portfolio.owner_email', true)));
begin
  if v_email is null or v_email = '' or v_email = 'you@example.com' or position('@' in v_email) = 0 then
    raise exception 'Please put YOUR email on line 1 of setup.sql, then click Run again.';
  end if;
end $$;


-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

-- Private: holds who owns this portfolio. Never readable by visitors.
create table if not exists public.settings (
  id          int  primary key default 1 check (id = 1),
  owner_email text not null
);

-- Exactly one row (id is locked to 1).
create table if not exists public.profile (
  id              int         primary key default 1 check (id = 1),
  name            text        not null default 'Your Name',
  tagline         text        not null default '',
  role            text        not null default '',
  location        text        not null default '',
  bio             text        not null default '',
  contact_email   text        not null default '',
  -- Any avatar style name (the dashboard lists the ones that exist), or 'photo'.
  avatar_style    text        not null default 'adventurer',
  avatar_seed     text        not null default 'portfolio',
  photo_url       text,
  accent_color    text        not null default '#7c5cff'
                  check (accent_color ~* '^#[0-9a-f]{6}$'),
  theme           text        not null default 'dark' check (theme in ('dark', 'light')),
  skills_style    text        not null default 'bento' check (skills_style in ('bento', 'sphere')),
  socials         jsonb       not null default '{}'::jsonb,
  github_username text        not null default '',
  fun_facts       text[]      not null default '{}',
  achievements    text[]      not null default '{}',
  resume_url      text,
  onboarded       boolean     not null default false,
  updated_at      timestamptz not null default now()
);

-- Newer profile options. "add column if not exists" lets portfolios created earlier pick
-- them up when this file is run again, without touching anything they already have.
alter table public.profile add column if not exists avatar_bg text not null default ''
  check (avatar_bg ~* '^(accent|#[0-9a-f]{6})?$');
alter table public.profile add column if not exists avatar_shape text not null default 'squircle'
  check (avatar_shape in ('squircle', 'circle', 'square'));
alter table public.profile add column if not exists status_text text not null default '';
alter table public.profile add column if not exists hidden_sections text[] not null default '{}';
alter table public.profile add column if not exists hero_3d boolean not null default true;
-- "theme" is what first-time visitors on a computer see; this is the same for phones.
alter table public.profile add column if not exists theme_mobile text not null default 'light'
  check (theme_mobile in ('dark', 'light'));
-- Numbers on the About section that the owner types in by hand: {"projects": 40, "years": 4}.
-- A missing key means "count it automatically".
alter table public.profile add column if not exists about_stats jsonb not null default '{}'::jsonb
  check (jsonb_typeof(about_stats) = 'object');

-- The first version only allowed three avatar styles. Replace that with a simple length check.
alter table public.profile drop constraint if exists profile_avatar_style_check;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profile_avatar_style_length') then
    alter table public.profile
      add constraint profile_avatar_style_length check (char_length(avatar_style) between 1 and 40);
  end if;
end $$;

create table if not exists public.skills (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  level      int         not null default 70 check (level between 0 and 100),
  icon       text        not null default '',
  sort_order int         not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id              uuid        primary key default gen_random_uuid(),
  title           text        not null,
  description     text        not null default '',
  image_url       text,
  tags            text[]      not null default '{}',
  live_url        text,
  repo_url        text,
  featured        boolean     not null default false,
  source          text        not null default 'manual' check (source in ('manual', 'github')),
  github_repo_id  bigint      unique,
  -- What GitHub said at the last sync. Lets "Sync now" tell your edits apart from GitHub's.
  github_snapshot jsonb,
  stars           int         not null default 0,
  sort_order      int         not null default 0,
  created_at      timestamptz not null default now()
);

create table if not exists public.experience (
  id          uuid        primary key default gen_random_uuid(),
  company     text        not null,
  role        text        not null,
  start_date  text        not null default '',
  end_date    text        not null default '',
  description text        not null default '',
  sort_order  int         not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.education (
  id         uuid        primary key default gen_random_uuid(),
  school     text        not null,
  degree     text        not null default '',
  year       text        not null default '',
  sort_order int         not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id         uuid        primary key default gen_random_uuid(),
  quote      text        not null check (char_length(quote) <= 600),
  author     text        not null check (char_length(author) <= 80),
  role       text        not null default '' check (char_length(role) <= 120),
  photo_url  text,
  sort_order int         not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null check (char_length(name) <= 100),
  email      text        not null check (char_length(email) <= 254),
  subject    text        not null default '' check (char_length(subject) <= 200),
  message    text        not null check (char_length(message) <= 5000),
  ip_hash    text        not null default '',
  is_read    boolean     not null default false,
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_rate_limit_idx
  on public.contact_messages (ip_hash, created_at desc);


-- -----------------------------------------------------------------------------
-- 2. Owner
-- -----------------------------------------------------------------------------

insert into public.settings (id, owner_email)
values (1, lower(trim(current_setting('portfolio.owner_email'))))
on conflict (id) do update set owner_email = excluded.owner_email;

-- True only when the signed-in user's email is the owner email.
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.settings s
    where lower(s.owner_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Locks sign-in down at the database level:
--  * nobody except the owner can ever create an account, and
--  * passwords are blanked, so the only way in is the emailed magic link.
create or replace function public.guard_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and not exists (
    select 1 from public.settings s where lower(s.owner_email) = lower(coalesce(new.email, ''))
  ) then
    raise exception 'This portfolio is private to edit.';
  end if;

  new.encrypted_password := '';
  return new;
end;
$$;

-- ("or replace" rather than drop + create: you don't own the auth.users table.)
create or replace trigger portfolio_guard_auth_user
  before insert or update of encrypted_password on auth.users
  for each row execute function public.guard_auth_user();


-- -----------------------------------------------------------------------------
-- 3. Row Level Security
-- -----------------------------------------------------------------------------

-- Public content: everyone reads, only the owner writes.
do $$
declare
  t text;
begin
  foreach t in array array['profile', 'skills', 'projects', 'experience', 'education', 'testimonials'] loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "Public can read" on public.%I', t);
    execute format(
      'create policy "Public can read" on public.%I for select to anon, authenticated using (true)', t);

    execute format('drop policy if exists "Owner can insert" on public.%I', t);
    execute format(
      'create policy "Owner can insert" on public.%I for insert to authenticated with check ((select public.is_owner()))', t);

    execute format('drop policy if exists "Owner can update" on public.%I', t);
    execute format(
      'create policy "Owner can update" on public.%I for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()))', t);

    execute format('drop policy if exists "Owner can delete" on public.%I', t);
    execute format(
      'create policy "Owner can delete" on public.%I for delete to authenticated using ((select public.is_owner()))', t);
  end loop;
end $$;

-- Settings: no policies at all, so only the server (service role) can read it.
alter table public.settings enable row level security;

-- Messages: only the owner reads. New messages are inserted by the server only.
alter table public.contact_messages enable row level security;

drop policy if exists "Owner can read messages" on public.contact_messages;
create policy "Owner can read messages" on public.contact_messages
  for select to authenticated using ((select public.is_owner()));

drop policy if exists "Owner can update messages" on public.contact_messages;
create policy "Owner can update messages" on public.contact_messages
  for update to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

drop policy if exists "Owner can delete messages" on public.contact_messages;
create policy "Owner can delete messages" on public.contact_messages
  for delete to authenticated using ((select public.is_owner()));


-- -----------------------------------------------------------------------------
-- 4. Grants (what each API role may even attempt; RLS then filters rows)
-- -----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated, service_role;

revoke all on
  public.settings, public.profile, public.skills, public.projects,
  public.experience, public.education, public.testimonials, public.contact_messages
from anon, authenticated;

grant select on
  public.profile, public.skills, public.projects, public.experience, public.education,
  public.testimonials
to anon, authenticated;

grant insert, update on public.profile to authenticated;

grant insert, update, delete on
  public.skills, public.projects, public.experience, public.education, public.testimonials
to authenticated;

grant select, update, delete on public.contact_messages to authenticated;

grant all on
  public.settings, public.profile, public.skills, public.projects,
  public.experience, public.education, public.testimonials, public.contact_messages
to service_role;

revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated, service_role;
revoke all on function public.guard_auth_user() from public, anon, authenticated;


-- -----------------------------------------------------------------------------
-- 5. updated_at trigger
-- -----------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profile_touch_updated_at on public.profile;
create trigger profile_touch_updated_at
  before update on public.profile
  for each row execute function public.touch_updated_at();


-- -----------------------------------------------------------------------------
-- 6. Storage buckets (public links, owner-only writes)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars',        'avatars',        true, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('project-images', 'project-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('resumes',        'resumes',        true, 5242880, array['application/pdf'])
on conflict (id) do update set
  public             = excluded.public,
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Files are viewable by anyone through their public link (public buckets).
-- The policies below only control listing and writing, which are owner-only.
drop policy if exists "Portfolio owner can list files" on storage.objects;
create policy "Portfolio owner can list files" on storage.objects
  for select to authenticated
  using (bucket_id in ('avatars', 'project-images', 'resumes') and (select public.is_owner()));

drop policy if exists "Portfolio owner can upload files" on storage.objects;
create policy "Portfolio owner can upload files" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('avatars', 'project-images', 'resumes') and (select public.is_owner()));

drop policy if exists "Portfolio owner can update files" on storage.objects;
create policy "Portfolio owner can update files" on storage.objects
  for update to authenticated
  using (bucket_id in ('avatars', 'project-images', 'resumes') and (select public.is_owner()))
  with check (bucket_id in ('avatars', 'project-images', 'resumes') and (select public.is_owner()));

drop policy if exists "Portfolio owner can delete files" on storage.objects;
create policy "Portfolio owner can delete files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('avatars', 'project-images', 'resumes') and (select public.is_owner()));


-- -----------------------------------------------------------------------------
-- 7. Starter content
-- -----------------------------------------------------------------------------

-- Replaces all portfolio content with examples. Messages are left alone.
create or replace function public.seed_dummy_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.skills     where true;
  delete from public.projects   where true;
  delete from public.experience where true;
  delete from public.education  where true;
  delete from public.testimonials where true;
  delete from public.profile    where true;

  insert into public.profile (
    id, name, tagline, role, location, bio, socials, fun_facts, achievements
  ) values (
    1,
    'Your Name',
    'I turn curious ideas into things people love to click.',
    'Full-Stack Developer',
    'Planet Earth',
    'Hi! I am a developer who enjoys building fast, playful and useful products. '
      || 'Edit this text from your dashboard to tell your own story: what you build, '
      || 'what you are learning, and what makes you excited to open your laptop.',
    jsonb_build_object(
      'github',    'https://github.com/',
      'linkedin',  'https://linkedin.com/',
      'instagram', '',
      'x',         'https://x.com/',
      'website',   ''
    ),
    array[
      'I debug best with a cup of chai in hand ☕',
      'My first program printed my own name 100 times',
      'I name my branches after snacks 🍪',
      'I can talk about keyboard switches for an hour'
    ],
    array[
      'Hackathon finalist 🏆',
      '500+ GitHub contributions',
      'Shipped 10 side projects',
      'Open-source contributor',
      'Mentored 20 students'
    ]
  );

  insert into public.skills (name, level, icon, sort_order) values
    ('TypeScript', 90, '🟦', 0),
    ('React',      88, '⚛️', 1),
    ('Next.js',    84, '▲',  2),
    ('Node.js',    78, '🟩', 3),
    ('PostgreSQL', 70, '🐘', 4),
    ('UI Design',  66, '🎨', 5);

  insert into public.projects (title, description, tags, repo_url, featured, sort_order) values
    ('Orbit Notes',
     'A calm note-taking app where ideas float in clusters. Offline-first, with instant search and shareable boards.',
     array['Next.js', 'Supabase', 'PWA'], 'https://github.com/', true, 0),
    ('Pixel Garden',
     'A multiplayer pixel canvas that grows plants as friends paint together in real time.',
     array['React', 'WebSockets', 'Canvas'], 'https://github.com/', false, 1),
    ('Snack Tracker',
     'Scan a barcode and see what is really inside your snack, explained in plain language.',
     array['TypeScript', 'REST API'], 'https://github.com/', false, 2),
    ('Study Beats',
     'A focus timer that mixes lo-fi loops to match how deep into a session you are.',
     array['Web Audio', 'Svelte'], 'https://github.com/', false, 3);

  insert into public.experience (company, role, start_date, end_date, description, sort_order) values
    ('Bright Labs', 'Software Engineer', 'Jul 2025', '',
     'Building the customer dashboard, cutting page load time in half and mentoring two interns.', 0),
    ('Studio Mango', 'Frontend Intern', 'Jan 2025', 'Jun 2025',
     'Shipped a design system used across three products and added automated accessibility checks.', 1);

  insert into public.education (school, degree, year, sort_order) values
    ('State University', 'B.Tech in Computer Science', '2021 – 2025', 0);

  insert into public.testimonials (quote, author, role, sort_order) values
    ('Ships quickly and cares about the details. Our dashboard went from slow to delightful in a month.',
     'Alex Rivera', 'Engineering Manager, Bright Labs', 0),
    ('A great teammate: clear in code reviews, patient with newcomers, and always up for pairing.',
     'Sam Okafor', 'Senior Engineer, Studio Mango', 1);
end;
$$;

-- Used by the dashboard's "Reset to dummy data" button.
create or replace function public.reset_to_dummy_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_owner() then
    raise exception 'Only the owner can reset this portfolio.';
  end if;

  perform public.seed_dummy_data();
  update public.profile set onboarded = true where id = 1;
end;
$$;

revoke all on function public.seed_dummy_data() from public, anon, authenticated;
grant execute on function public.seed_dummy_data() to service_role;
revoke all on function public.reset_to_dummy_data() from public, anon;
grant execute on function public.reset_to_dummy_data() to authenticated, service_role;

-- Only fill in examples on the very first run.
do $$
begin
  if not exists (select 1 from public.profile) then
    perform public.seed_dummy_data();
  end if;
end $$;

-- Tell the API to notice the new tables right away.
notify pgrst, 'reload schema';

select '✅ Your portfolio database is ready! Owner: ' || owner_email as result
from public.settings;
