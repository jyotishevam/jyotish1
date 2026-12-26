begin;
create table public.birth_profiles (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 full_name text not null check(length(trim(full_name)) between 1 and 100),
 phone text check(phone is null or phone ~ '^[+]?[0-9]{7,15}$'),
 dob date check(dob between '1900-01-01' and current_date),
 birth_time time,
 birth_place text check(length(birth_place)<=120),
 language text not null check(language in ('hi','en'))
);
alter table public.birth_profiles enable row level security;
revoke all on public.birth_profiles from anon,authenticated,public;
grant select,insert,delete on public.birth_profiles to authenticated;
grant update(full_name,phone,dob,birth_time,birth_place,language) on public.birth_profiles to authenticated;
create policy own_birth_profile on public.birth_profiles for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
commit;
