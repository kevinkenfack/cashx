-- Ensure pgcrypto for gen_random_uuid (safe if already present)
create extension if not exists pgcrypto with schema public;

-- Create a SECURITY DEFINER helper to check admin without recursing through RLS
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public, extensions, pg_temp
as $$
  select exists (
    select 1
    from public.user_roles r
    where r.user_id = auth.uid()
      and r.role = 'admin'
  );
$$;

-- Allow authenticated/anon to execute the helper
grant execute on function public.is_admin() to authenticated, anon;

-- Replace the recursive policy with one using the helper
do $$
begin
  if exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_roles' and policyname = 'admins can read all roles'
  ) then
    drop policy "admins can read all roles" on public.user_roles;
  end if;
end
$$;

create policy "admins can read all roles"
on public.user_roles for select
to authenticated
using ( public.is_admin() );
