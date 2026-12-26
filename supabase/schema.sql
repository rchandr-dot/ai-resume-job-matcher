-- Run this once in the Supabase SQL Editor.

create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  job_title text not null,
  match_score int not null check (match_score between 0 and 100),
  result jsonb not null,
  created_at timestamptz not null default now()
);

-- Row-level security: each user can only see and add their own analyses.
alter table public.analyses enable row level security;

create policy "Users read their own analyses"
  on public.analyses for select
  using (auth.uid() = user_id);

create policy "Users insert their own analyses"
  on public.analyses for insert
  with check (auth.uid() = user_id);

create policy "Users delete their own analyses"
  on public.analyses for delete
  using (auth.uid() = user_id);
