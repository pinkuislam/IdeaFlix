-- Add application-level admin role to profiles.
-- Admins are identified by profiles.role = 'admin'. Cross-user admin reads/writes
-- use the service role on the server (never exposed to the client).

alter table public.profiles
  add column role text not null default 'user'
    check (role in ('user', 'admin'));

create index idx_profiles_role on public.profiles (role);
