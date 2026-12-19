-- ============================================================================
-- PRANAY EDITS - SUPABASE POSTGRESQL SCHEMA, RLS POLICIES & STORAGE SETUP
-- Run this entire script in the Supabase SQL Editor (Project -> SQL Editor).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Pranay',
  email text not null,
  role text not null default 'viewer' check (role in ('admin', 'viewer')),
  bio text not null default '',
  editing_philosophy text not null default '',
  experience_years text not null default '4+ Years',
  projects_completed text not null default '120+',
  avatar_url text not null default '',
  showreel_url text not null default '',
  showreel_thumbnail_url text not null default '',
  hero_bg_video_url text not null default '',
  whatsapp_url text not null default '',
  instagram_url text not null default '',
  linkedin_url text not null default '',
  contact_email text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null check (char_length(trim(description)) >= 5),
  category text not null check (
    category in (
      'Cinematic Reels',
      'Travel Videos',
      'Instagram Reels',
      'Event Highlights',
      'Promotional Videos',
      'Color Grading'
    )
  ),
  thumbnail_url text not null default '',
  video_url text not null check (char_length(trim(video_url)) >= 5),
  featured boolean not null default false,
  published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null check (char_length(trim(description)) >= 5),
  icon text not null default 'Film',
  sort_order integer not null default 0,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(trim(client_name)) >= 2),
  feedback text not null check (char_length(trim(feedback)) >= 5),
  project_name text not null check (char_length(trim(project_name)) >= 2),
  project_id uuid references public.projects(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(trim(client_name)) >= 2),
  email text not null check (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  project_type text not null check (char_length(trim(project_type)) >= 2),
  budget text not null check (char_length(trim(budget)) >= 1),
  message text not null check (char_length(trim(message)) >= 10),
  status text not null default 'pending' check (status in ('pending', 'contacted', 'completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.pune_leads (
  id uuid primary key default gen_random_uuid(),
  company_name text not null check (char_length(trim(company_name)) >= 2),
  category text not null,
  area text not null default 'Pune',
  phone text not null,
  alternate_phone text not null default '',
  call_status text not null default 'not_called' check (
    call_status in ('not_called', 'called', 'follow_up', 'interested', 'not_interested')
  ),
  notes text not null default '',
  last_called_at timestamptz,
  created_at timestamptz not null default now()
);

-- Helpful indexes for filtering & dashboard sorting
create index if not exists idx_projects_published_featured_created
  on public.projects (published, featured desc, created_at desc);
create index if not exists idx_projects_category
  on public.projects (category);
create index if not exists idx_inquiries_status_created
  on public.inquiries (status, created_at desc);
create index if not exists idx_services_sort
  on public.services (sort_order asc, created_at asc);

-- ----------------------------------------------------------------------------
-- 2. PUBLIC PORTFOLIO PROFILE VIEW (Hides private auth role & private fields)
-- ----------------------------------------------------------------------------

create or replace view public.public_portfolio_profile as
select
  id,
  full_name,
  bio,
  editing_philosophy,
  experience_years,
  projects_completed,
  avatar_url,
  showreel_url,
  showreel_thumbnail_url,
  hero_bg_video_url,
  whatsapp_url,
  instagram_url,
  linkedin_url,
  contact_email,
  updated_at
from public.profiles
where role = 'admin'
order by updated_at desc
limit 1;

grant select on public.public_portfolio_profile to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. FUNCTIONS & TRIGGERS
-- ----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- Prevent users from self-escalating their role via client API
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_user not in ('postgres', 'supabase_admin', 'service_role') then
      raise exception 'Role changes are restricted to database administrators.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- Automatically create a viewer profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'Pranay'),
    coalesce(new.email, ''),
    'viewer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 4. TABLE PRIVILEGES & ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant select, insert, update, delete on public.pune_leads to authenticated;

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.inquiries enable row level security;
alter table public.pune_leads enable row level security;

-- PROFILES
drop policy if exists "Users can view own profile or admin can view all" on public.profiles;
create policy "Users can view own profile or admin can view all"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Admin can update own profile" on public.profiles;
create policy "Admin can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id and public.is_admin())
  with check (auth.uid() = id and public.is_admin());

-- PROJECTS (Public sees only published projects; Admin has full CRUD)
drop policy if exists "Public can view published projects" on public.projects;
create policy "Public can view published projects"
  on public.projects for select
  to anon, authenticated
  using (published = true or public.is_admin());

drop policy if exists "Admin can insert projects" on public.projects;
create policy "Admin can insert projects"
  on public.projects for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update projects" on public.projects;
create policy "Admin can update projects"
  on public.projects for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete projects" on public.projects;
create policy "Admin can delete projects"
  on public.projects for delete
  to authenticated
  using (public.is_admin());

-- SERVICES (Public read; Admin write)
drop policy if exists "Public can view services" on public.services;
create policy "Public can view services"
  on public.services for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert services" on public.services;
create policy "Admin can insert services"
  on public.services for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update services" on public.services;
create policy "Admin can update services"
  on public.services for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete services" on public.services;
create policy "Admin can delete services"
  on public.services for delete
  to authenticated
  using (public.is_admin());

-- TESTIMONIALS (Public read; Admin write)
drop policy if exists "Public can view testimonials" on public.testimonials;
create policy "Public can view testimonials"
  on public.testimonials for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert testimonials" on public.testimonials;
create policy "Admin can insert testimonials"
  on public.testimonials for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update testimonials" on public.testimonials;
create policy "Admin can update testimonials"
  on public.testimonials for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete testimonials" on public.testimonials;
create policy "Admin can delete testimonials"
  on public.testimonials for delete
  to authenticated
  using (public.is_admin());

-- INQUIRIES (Anyone can submit pending inquiry; Admin reads/updates/deletes)
drop policy if exists "Anyone can submit pending inquiry" on public.inquiries;
create policy "Anyone can submit pending inquiry"
  on public.inquiries for insert
  to anon, authenticated
  with check (status = 'pending');

drop policy if exists "Admin can view inquiries" on public.inquiries;
create policy "Admin can view inquiries"
  on public.inquiries for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin can update inquiries" on public.inquiries;
create policy "Admin can update inquiries"
  on public.inquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete inquiries" on public.inquiries;
create policy "Admin can delete inquiries"
  on public.inquiries for delete
  to authenticated
  using (public.is_admin());

-- PUNE LEADS (Admin-only private outreach CRM)
drop policy if exists "Admin can view pune leads" on public.pune_leads;
create policy "Admin can view pune leads"
  on public.pune_leads for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin can insert pune leads" on public.pune_leads;
create policy "Admin can insert pune leads"
  on public.pune_leads for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update pune leads" on public.pune_leads;
create policy "Admin can update pune leads"
  on public.pune_leads for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete pune leads" on public.pune_leads;
create policy "Admin can delete pune leads"
  on public.pune_leads for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. SUPABASE STORAGE BUCKET (Thumbnails & Profile Images Only, max 5MB)
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read access for portfolio media" on storage.objects;
create policy "Public read access for portfolio media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin can upload portfolio media" on storage.objects;
create policy "Admin can upload portfolio media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin can update portfolio media" on storage.objects;
create policy "Admin can update portfolio media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin can delete portfolio media" on storage.objects;
create policy "Admin can delete portfolio media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin());
