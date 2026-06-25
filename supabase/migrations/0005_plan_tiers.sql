-- Rename plan tiers for MVP billing (no Stripe yet):
--   free → free (5 generations/month)
--   pro → creator (50 generations/month)
--   enterprise → agency (effectively unlimited)

alter table public.profiles drop constraint if exists profiles_plan_check;

update public.profiles set plan = 'creator' where plan = 'pro';
update public.profiles set plan = 'agency' where plan = 'enterprise';

-- Sync limits for rows still on the old defaults.
update public.profiles
   set monthly_generation_limit = 5
 where plan = 'free' and monthly_generation_limit = 50;

update public.profiles
   set monthly_generation_limit = 50
 where plan = 'creator' and monthly_generation_limit = 500;

update public.profiles
   set monthly_generation_limit = 999999
 where plan = 'agency' and monthly_generation_limit = 5000;

alter table public.profiles
  add constraint profiles_plan_check
    check (plan in ('free', 'creator', 'agency'));

alter table public.profiles
  alter column monthly_generation_limit set default 5;
