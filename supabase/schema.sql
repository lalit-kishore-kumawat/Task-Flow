-- ============================================================================
-- Taskflow Supabase Database Schema, RLS Policies, Triggers & Realtime Setup
-- Run this complete script in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Create the tasks table
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null check (char_length(trim(title)) > 0),
  description text,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  category text,
  due_date timestamptz,
  is_completed boolean not null default false,
  -- Bonus fields for drag-and-drop ordering, subtasks, and recurring tasks
  position integer not null default 0,
  subtasks jsonb not null default '[]'::jsonb,
  recurrence text not null default 'none' check (recurrence in ('none', 'daily', 'weekly', 'monthly')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Index on (user_id, due_date) for fast user-scoped due-date filtering & sorting
create index if not exists idx_tasks_user_due_date
  on public.tasks (user_id, due_date);

-- Supporting index for drag-and-drop ordering per user
create index if not exists idx_tasks_user_position
  on public.tasks (user_id, position);

-- 3. Trigger function to automatically update updated_at on row modification
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
  before update on public.tasks
  for each row
  execute function public.handle_updated_at();

-- 4. Enable Row Level Security (RLS)
alter table public.tasks enable row level security;

-- Drop existing policies if re-running script
drop policy if exists "Users can view their own tasks" on public.tasks;
drop policy if exists "Users can create their own tasks" on public.tasks;
drop policy if exists "Users can update their own tasks" on public.tasks;
drop policy if exists "Users can delete their own tasks" on public.tasks;

-- Strict per-user RLS policies
create policy "Users can view their own tasks"
  on public.tasks
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own tasks"
  on public.tasks
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own tasks"
  on public.tasks
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own tasks"
  on public.tasks
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Enable Realtime replication on the tasks table
alter table public.tasks replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;
end;
$$;
