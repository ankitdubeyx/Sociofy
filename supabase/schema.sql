-- Run this once in your Supabase project's SQL Editor (https://supabase.com/dashboard)

create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null,
  content text not null,
  cover_image text,
  category text not null default 'Social Media',
  author text not null default 'Sociofy Team',
  read_time_minutes integer not null default 3,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blogs_status_published_at
  on public.blogs (status, published_at desc nulls last, created_at desc);

alter table public.blogs enable row level security;

-- Public visitors can only read published articles; all admin writes happen
-- server-side via SUPABASE_SERVICE_ROLE_KEY in Next.js Route Handlers.
drop policy if exists "Public read published blogs" on public.blogs;
create policy "Public read published blogs"
  on public.blogs
  for select
  using (status = 'published');

-- Public storage bucket for blog cover images uploaded from /admin
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read blog images" on storage.objects;
create policy "Public read blog images"
  on storage.objects
  for select
  using (bucket_id = 'blog-images');

-- Private Contact Form enquiries & Footer newsletter subscribers (server-side only via service role)
create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  service text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_enquiries_created_at
  on public.contact_enquiries (created_at desc);

alter table public.contact_enquiries enable row level security;

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_newsletter_subscribers_created_at
  on public.newsletter_subscribers (created_at desc);

alter table public.newsletter_subscribers enable row level security;
