-- Allow admins to read all profiles using the SECURITY DEFINER helper
-- Assumes public.is_admin() exists (created in 20251017135600_fix_admin_policy.sql)

-- Enable RLS if not already enabled (safe if already enabled)
alter table if exists public.profiles enable row level security;

-- Drop existing policy with same name to avoid duplicates
do $$
begin
  if exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'admins can read all profiles'
  ) then
    drop policy "admins can read all profiles" on public.profiles;
  end if;
end
$$;

-- Create admin read-all policy
create policy "admins can read all profiles"
on public.profiles for select
to authenticated
using ( public.is_admin() );
