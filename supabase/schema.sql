-- ==============================================================================
-- Khon Phinil Blog - Complete Supabase Database Schema
-- Step 1: Tables, RLS Policies, Security Functions, Triggers, and Seed Data
-- ==============================================================================

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ==============================================================================
-- TABLES
-- ==============================================================================

-- Table: profiles
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  bio text,
  is_admin boolean default false not null,
  created_at timestamp with time zone default now() not null
);

-- Table: categories
create table if not exists public.categories (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  description text,
  created_at timestamp with time zone default now() not null
);

-- Table: tags
create table if not exists public.tags (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null
);

-- Table: posts
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text unique not null,
  excerpt text,
  content text not null default '',
  content_format text not null default 'markdown', -- 'markdown' | 'html'
  cover_url text,
  status text not null default 'draft', -- 'draft' | 'published' | 'archived'
  is_featured boolean default false not null,
  views integer default 0 not null,
  reading_time integer default 1 not null,
  published_at timestamp with time zone,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Table: post_tags
create table if not exists public.post_tags (
  post_id uuid references public.posts(id) on delete cascade not null,
  tag_id uuid references public.tags(id) on delete cascade not null,
  primary key (post_id, tag_id)
);

-- Table: comments
create table if not exists public.comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  parent_id uuid references public.comments(id) on delete cascade,
  author_name text not null,
  author_email text not null,
  content text not null,
  is_approved boolean default false not null,
  created_at timestamp with time zone default now() not null
);

-- Table: ads
create table if not exists public.ads (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slot text not null, -- 'header' | 'sidebar_top' | 'sidebar_bottom' | 'in_article' | 'below_post' | 'footer'
  ad_type text not null default 'image', -- 'image' | 'script'
  image_url text,
  link_url text,
  script_code text,
  width integer,
  height integer,
  position integer default 0 not null,
  is_active boolean default true not null,
  starts_at timestamp with time zone,
  ends_at timestamp with time zone,
  impressions integer default 0 not null,
  clicks integer default 0 not null
);

-- Table: media
create table if not exists public.media (
  id uuid default gen_random_uuid() primary key,
  uploaded_by uuid references public.profiles(id) on delete set null,
  object_key text not null,
  public_url text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  alt_text text,
  created_at timestamp with time zone default now() not null
);

-- Table: cv_sections
create table if not exists public.cv_sections (
  id uuid default gen_random_uuid() primary key,
  key text unique not null,
  title text not null,
  icon text,
  position integer default 0 not null,
  is_visible boolean default true not null
);

-- Table: cv_items
create table if not exists public.cv_items (
  id uuid default gen_random_uuid() primary key,
  section_id uuid references public.cv_sections(id) on delete cascade not null,
  label text not null,
  value text,
  subtitle text,
  url text,
  position integer default 0 not null
);

-- Table: site_settings
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default now() not null
);

-- Table: subscribers
create table if not exists public.subscribers (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  is_active boolean default true not null,
  created_at timestamp with time zone default now() not null
);

-- Table: contact_messages
create table if not exists public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  subject text,
  message text not null,
  is_read boolean default false not null,
  created_at timestamp with time zone default now() not null
);

-- ==============================================================================
-- INDEXES
-- ==============================================================================

create index if not exists idx_posts_status on public.posts(status);
create index if not exists idx_posts_slug on public.posts(slug);
create index if not exists idx_posts_published_at on public.posts(published_at desc);
create index if not exists idx_posts_category on public.posts(category_id);
create index if not exists idx_comments_post on public.comments(post_id);
create index if not exists idx_comments_is_approved on public.comments(is_approved);
create index if not exists idx_ads_slot_active on public.ads(slot, is_active);
create index if not exists idx_cv_items_section on public.cv_items(section_id);

-- ==============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ==============================================================================

-- Function to check whether the current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

-- Auto-handle new user registration into public.profiles
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, is_admin)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    false
  )
  on conflict (id) do update
  set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger to update updated_at on posts
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_posts_updated_at on public.posts;
create trigger set_posts_updated_at
  before update on public.posts
  for each row execute function public.handle_updated_at();

-- Safe public functions to increment metrics without opening table updates
create or replace function public.increment_post_views(p_post_id uuid)
returns void
language sql
security definer
as $$
  update public.posts
  set views = views + 1
  where id = p_post_id and status = 'published';
$$;

create or replace function public.record_ad_impression(p_ad_id uuid)
returns void
language sql
security definer
as $$
  update public.ads
  set impressions = impressions + 1
  where id = p_ad_id and is_active = true;
$$;

create or replace function public.record_ad_click(p_ad_id uuid)
returns void
language sql
security definer
as $$
  update public.ads
  set clicks = clicks + 1
  where id = p_ad_id and is_active = true;
$$;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.posts enable row level security;
alter table public.post_tags enable row level security;
alter table public.comments enable row level security;
alter table public.ads enable row level security;
alter table public.media enable row level security;
alter table public.cv_sections enable row level security;
alter table public.cv_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- --- profiles ---
create policy "Public can view author profiles"
  on public.profiles for select
  using (true);

create policy "Admin has full access to profiles"
  on public.profiles for all
  using (public.is_admin());

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- --- categories ---
create policy "Public can select categories"
  on public.categories for select
  using (true);

create policy "Admin has full access to categories"
  on public.categories for all
  using (public.is_admin());

-- --- tags ---
create policy "Public can select tags"
  on public.tags for select
  using (true);

create policy "Admin has full access to tags"
  on public.tags for all
  using (public.is_admin());

-- --- posts ---
create policy "Public can select published posts"
  on public.posts for select
  using (status = 'published' or public.is_admin());

create policy "Admin has full access to posts"
  on public.posts for all
  using (public.is_admin());

-- --- post_tags ---
create policy "Public can select post tags"
  on public.post_tags for select
  using (true);

create policy "Admin has full access to post_tags"
  on public.post_tags for all
  using (public.is_admin());

-- --- comments ---
create policy "Public can select approved comments"
  on public.comments for select
  using (is_approved = true or public.is_admin());

create policy "Public can insert pending comments"
  on public.comments for insert
  with check (is_approved = false);

create policy "Admin has full access to comments"
  on public.comments for all
  using (public.is_admin());

-- --- ads ---
create policy "Public can select active ads within date range"
  on public.ads for select
  using (
    public.is_admin() or (
      is_active = true
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at >= now())
    )
  );

create policy "Admin has full access to ads"
  on public.ads for all
  using (public.is_admin());

-- --- media ---
create policy "Public can select media"
  on public.media for select
  using (true);

create policy "Admin has full access to media"
  on public.media for all
  using (public.is_admin());

-- --- cv_sections ---
create policy "Public can select visible cv sections"
  on public.cv_sections for select
  using (is_visible = true or public.is_admin());

create policy "Admin has full access to cv_sections"
  on public.cv_sections for all
  using (public.is_admin());

-- --- cv_items ---
create policy "Public can select cv items from visible sections"
  on public.cv_items for select
  using (
    public.is_admin() or exists (
      select 1 from public.cv_sections s
      where s.id = cv_items.section_id and s.is_visible = true
    )
  );

create policy "Admin has full access to cv_items"
  on public.cv_items for all
  using (public.is_admin());

-- --- site_settings ---
create policy "Public can select site settings"
  on public.site_settings for select
  using (true);

create policy "Admin has full access to site_settings"
  on public.site_settings for all
  using (public.is_admin());

-- --- subscribers ---
create policy "Public can subscribe with email"
  on public.subscribers for insert
  with check (is_active = true);

create policy "Admin has full access to subscribers"
  on public.subscribers for all
  using (public.is_admin());

-- --- contact_messages ---
create policy "Public can submit contact messages"
  on public.contact_messages for insert
  with check (is_read = false);

create policy "Admin has full access to contact_messages"
  on public.contact_messages for all
  using (public.is_admin());

-- ==============================================================================
-- SEED DATA
-- ==============================================================================

-- Seed Categories
insert into public.categories (name, slug, description)
values
  ('Web Development', 'web-development', 'Modern full-stack web engineering, frontend architectures, and UI patterns.'),
  ('React & JavaScript', 'react-javascript', 'Deep dives into React, JavaScript runtime internals, state management, and modern toolchains.'),
  ('Backend & Cloud', 'backend-cloud', 'Serverless computing, Cloudflare Workers, PostgreSQL, REST APIs, and microservices.'),
  ('DevOps & Tooling', 'devops-tooling', 'CI/CD workflows, build tools, performance audits, and cloud infrastructure.'),
  ('Work & Career', 'work-career', 'Real-world software engineering experiences, incident post-mortems, and engineering practices.')
on conflict (slug) do nothing;

-- Seed Default Site Settings
insert into public.site_settings (key, value)
values
  ('general', '{"title": "Khon Phinil", "tagline": "Second-Year Digital Economy Student • Tech & Web Notes", "description": "A personal technology blog by Khon Phinil, second-year Digital Economy student at National University of Management.", "footer_text": "© 2026 Khon Phinil. All rights reserved.", "cv_pdf_url": ""}'::jsonb),
  ('profile', '{"name": "Khon Phinil", "role": "Second-Year Digital Economy Student", "university": "National University of Management", "major": "Digital Economy", "year": "Second-year student", "location": "Phnom Penh, Cambodia", "email": "khonphinil@gmail.com", "github": "https://github.com", "linkedin": "https://linkedin.com", "bio": "Second-year Digital Economy student at National University of Management in Phnom Penh. Passionate about web development, coding, and digital business."}'::jsonb)
on conflict (key) do nothing;

-- Seed Default CV Sections
insert into public.cv_sections (key, title, icon, position, is_visible)
values
  ('summary', 'About Me', 'user', 1, true),
  ('education', 'Education', 'graduation-cap', 2, true),
  ('interests', 'Academic & Digital Interests', 'code', 3, true),
  ('projects', 'Projects & Academic Activities', 'folder-git-2', 4, true),
  ('skills', 'Skills & Tools', 'code', 5, true)
on conflict (key) do nothing;

