-- ============================================================================
-- PRANAY EDITS - PUNE VIDEO & CREATIVE AGENCY CALLING LIST (ADMIN-ONLY)
-- Run in Supabase SQL Editor to add private Pune leads outreach tracking.
-- ============================================================================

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

create index if not exists idx_pune_leads_status_category
  on public.pune_leads (call_status, category, created_at asc);

grant select, insert, update, delete on public.pune_leads to authenticated;

alter table public.pune_leads enable row level security;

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
