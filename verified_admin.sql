-- Configure additional_admin_email privately in the existing singleton settings row.
alter table practice_private.settings add column if not exists additional_admin_email text;

create or replace function public.practice_admin()
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
   select 1 from auth.users u join practice_private.settings s
   on lower(u.email) in (s.owner_email, s.additional_admin_email)
   where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null
   and lower(auth.jwt()->>'email')=lower(u.email)
   and (u.raw_app_meta_data->>'registration') is distinct from 'customer_direct'
 )
$$;

create or replace function public.customer_registration_check(address text, source_key text)
returns text language plpgsql security definer set search_path='' as $$
declare used integer; reserved practice_private.settings%rowtype;
begin
 select * into strict reserved from practice_private.settings;
 if lower(trim(address)) in (lower(trim(reserved.owner_email)),lower(trim(reserved.additional_admin_email))) then return 'verify'; end if;
 delete from practice_private.signup_buckets where start_time<now()-interval '1 hour';
 insert into practice_private.signup_buckets as b values(source_key,now(),1)
 on conflict (bucket) do update set attempts=b.attempts+1 returning attempts into used;
 if used>12 then return 'slow';end if;
 return 'customer';
end $$;

create or replace function public.practice_recovery_check(address text, pin text)
returns boolean language plpgsql security definer set search_path='' as $$
declare digest text;
begin
 if address is null or length(address)>254 or pin is null or pin !~ '^[0-9]{4}$' then return false; end if;
 update practice_private.settings
 set recovery_count=case when recovery_since>now()-interval '10 minutes' then recovery_count+1 else 1 end,
 recovery_since=case when recovery_since>now()-interval '10 minutes' then recovery_since else now() end
 where lower(trim(address)) in (owner_email,additional_admin_email) and recovery_hash is not null
 and (recovery_count<5 or recovery_since<=now()-interval '10 minutes')
 returning recovery_hash into digest;
 if not found then return false; end if;
 return extensions.crypt(pin,digest)=digest;
end $$;
