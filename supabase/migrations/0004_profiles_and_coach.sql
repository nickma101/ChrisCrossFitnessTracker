-- 0004: user profiles (usernames), admin marking, and admin cross-user access
-- for coaching. Run in the Supabase SQL Editor.

-- --------------------------------------------------------------------------
-- Admin emails: accounts listed here can coach (see & manage every user's
-- data). Keep this in sync with the app's VITE_ADMIN_EMAILS.
-- --------------------------------------------------------------------------
create table if not exists public.admin_emails (email text primary key);
alter table public.admin_emails enable row level security; -- no policies: no direct client access
insert into public.admin_emails (email) values ('nicolas.mattis@gmx.de')
  on conflict do nothing;

-- Is the signed-in user an admin? SECURITY DEFINER so it can read admin_emails.
create or replace function public.is_admin()
  returns boolean
  language sql
  stable
  security definer
  set search_path = public
as $$
  select exists (
    select 1 from public.admin_emails
    where lower(email) = lower(auth.jwt() ->> 'email')
  );
$$;

-- --------------------------------------------------------------------------
-- profiles: one row per user, with an optional username.
-- --------------------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  username   text unique,
  email      text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles readable by self or admin" on public.profiles;
create policy "profiles readable by self or admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles updatable by self" on public.profiles;
create policy "profiles updatable by self"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Auto-create a profile for each new user (username from sign-up metadata).
create or replace function public.handle_new_user()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
as $$
begin
  insert into public.profiles (id, email, username)
  values (new.id, new.email, nullif(new.raw_user_meta_data ->> 'username', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users that already exist.
insert into public.profiles (id, email, username)
select u.id, u.email, nullif(u.raw_user_meta_data ->> 'username', '')
from auth.users u
on conflict (id) do nothing;

-- --------------------------------------------------------------------------
-- Admins can read & write any user's plans and sessions (coaching).
-- --------------------------------------------------------------------------
drop policy if exists "plans are owned by their user" on public.plans;
create policy "plans are owned by their user"
  on public.plans for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "sessions are owned by their user" on public.sessions;
create policy "sessions are owned by their user"
  on public.sessions for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

notify pgrst, 'reload schema';
