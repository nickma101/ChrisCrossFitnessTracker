-- 0005: enforce unique usernames (case-insensitive) + a public availability
-- check, and make profile creation resilient to races. Run in the SQL Editor.

-- Case-insensitive uniqueness (so "Chris" and "chris" can't both exist).
create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username));

-- Public check callable before sign-up (anon). Available = not taken AND >= 3 chars.
create or replace function public.username_available(name text)
  returns boolean
  language sql
  stable
  security definer
  set search_path = public
as $$
  select length(trim(coalesce(name, ''))) >= 3
    and not exists (
      select 1 from public.profiles where lower(username) = lower(trim(name))
    );
$$;

grant execute on function public.username_available(text) to anon, authenticated;

-- Profile creation must never fail the auth sign-up, even on a username clash.
create or replace function public.handle_new_user()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
as $$
declare
  uname text := nullif(new.raw_user_meta_data ->> 'username', '');
begin
  begin
    insert into public.profiles (id, email, username) values (new.id, new.email, uname);
  exception when unique_violation then
    -- username taken in a race: create the profile without one; set it later.
    insert into public.profiles (id, email, username)
    values (new.id, new.email, null)
    on conflict (id) do nothing;
  end;
  return new;
end;
$$;

notify pgrst, 'reload schema';
