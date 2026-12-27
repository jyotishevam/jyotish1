-- Recovery only starts email verification. Never use this result to authorize access.
alter table practice_private.settings add column recovery_hash text,
 add column recovery_since timestamptz, add column recovery_count integer not null default 0;
-- Set recovery_hash separately with extensions.crypt using a fresh bcrypt salt.
create function public.practice_recovery_check(address text, pin text)
returns boolean language plpgsql security definer set search_path='' as $$
declare digest text;
begin
 if address is null or length(address)>254 or pin is null or pin !~ '^[0-9]{4}$' then return false; end if;
 update practice_private.settings
 set recovery_count=case when recovery_since>now()-interval '10 minutes' then recovery_count+1 else 1 end,
 recovery_since=case when recovery_since>now()-interval '10 minutes' then recovery_since else now() end
 where owner_email=lower(trim(address)) and recovery_hash is not null
 and (recovery_count<5 or recovery_since<=now()-interval '10 minutes')
 returning recovery_hash into digest;
 if not found then return false; end if;
 return extensions.crypt(pin,digest)=digest;
end $$;
revoke all on function public.practice_recovery_check(text,text) from public;
grant execute on function public.practice_recovery_check(text,text) to anon,authenticated;
