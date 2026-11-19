-- Run this in Supabase Dashboard -> SQL Editor -> New query.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text default '',
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- SECURITY DEFINER helper prevents recursive RLS checks against profiles.
create or replace function public.is_ausaid_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'); $$;
grant execute on function public.is_ausaid_admin() to authenticated;

-- Users may read their own profile; admins may read the directory.
create policy "profiles_select_self_or_admin"
on public.profiles for select to authenticated
using (auth.uid() = id or public.is_ausaid_admin());

create policy "profiles_insert_self_as_user"
on public.profiles for insert to authenticated
with check (auth.uid() = id and role = 'user');

-- Automatically create a basic profile whenever a Supabase Auth user registers.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''),
          new.email, coalesce(new.raw_user_meta_data->>'phone', ''), 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create policy "profiles_update_self"
on public.profiles for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id and role = 'user');

-- Admin role is set by an owner in SQL only, not by the public registration flow.
-- Create the admin account through Supabase Auth, then run the update below,
-- replacing the email with the admin account's exact email:
-- update public.profiles set role = 'admin' where email = 'admin@example.com';
