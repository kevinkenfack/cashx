-- Create transfers table for account-to-account transfers
-- Safe to run multiple times
create extension if not exists pgcrypto;

create table if not exists public.transfers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  from_account_id uuid not null references public.accounts(id) on delete cascade,
  to_account_id uuid not null references public.accounts(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  note text,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists transfers_user_created_idx on public.transfers(user_id, created_at desc);
create index if not exists transfers_from_idx on public.transfers(from_account_id);
create index if not exists transfers_to_idx on public.transfers(to_account_id);

-- Row Level Security (RLS)
alter table public.transfers enable row level security;

-- Transfers policies (following project naming convention)
CREATE POLICY "Users can view own transfers" ON public.transfers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own transfers" ON public.transfers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transfers" ON public.transfers
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transfers" ON public.transfers
  FOR DELETE USING (auth.uid() = user_id);
