begin;
-- Only the backend can use the anonymous signup budget or read the reserved address.
create table practice_private.signup_buckets(
 bucket text primary key, start_time timestamptz not null, attempts integer not null
);
alter table practice_private.signup_buckets enable row level security;
revoke all on practice_private.signup_buckets from public,anon,authenticated;
create function public.customer_registration_check(address text, source_key text)
returns text language plpgsql security definer set search_path='' as $$
declare used integer; reserved text;
begin
 select owner_email into strict reserved from practice_private.settings;
 if lower(trim(address))=lower(trim(reserved)) then return 'verify';end if;
 delete from practice_private.signup_buckets where start_time<now()-interval '1 hour';
 insert into practice_private.signup_buckets as b values(source_key,now(),1)
 on conflict (bucket) do update set attempts=b.attempts+1 returning attempts into used;
 if used>12 then return 'slow';end if;
 return 'customer';
end $$;
revoke all on function public.customer_registration_check(text,text) from public,anon,authenticated;
grant execute on function public.customer_registration_check(text,text) to service_role;

-- Never treat a self-declared email address as proof of practice ownership.
create or replace function public.practice_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join practice_private.settings s on lower(u.email)=s.owner_email
 where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null and lower(auth.jwt()->>'email')=s.owner_email
 and (u.raw_app_meta_data->>'registration') is distinct from 'customer_direct')
$$;
alter table public.consultations add column email_self_declared boolean not null default false;
create function practice_private.record_contact_source() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.email_self_declared:=coalesce((select raw_app_meta_data->>'registration'='customer_direct' from auth.users where id=new.user_id),false);
 return new;
end $$;
create trigger contact_source before insert on public.consultations for each row execute function practice_private.record_contact_source();
commit;
