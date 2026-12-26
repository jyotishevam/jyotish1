begin;
create schema if not exists practice_private;
revoke all on schema practice_private from public,anon,authenticated;
create table practice_private.settings(
 singleton boolean primary key default true check(singleton),
 owner_email text not null, contact text not null, payee text not null
);
create table practice_private.receipts(
 reference text primary key, amount integer not null,
 verified_at timestamptz not null default now(), verified_by uuid not null
);
alter table practice_private.settings enable row level security;
alter table practice_private.receipts enable row level security;
revoke all on all tables in schema practice_private from public,anon,authenticated;
alter table public.consultations
 add column payment text not null default 'legacy' check(payment in ('legacy','unpaid','review','retry','paid')),
 add column utr text check(utr ~ '^[0-9]{12}$'),
 add column amount integer generated always as (case service when 0 then 199 when 1 then 999 when 2 then 1499 end) stored,
 add column reply text check(length(reply)<=6000),
 add column revised_at timestamptz,
 add column version integer not null default 0;
alter table public.consultations alter column payment set default 'unpaid';
create index consultation_inbox_time on public.consultations(created_at desc);
create function public.practice_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join practice_private.settings s on lower(u.email)=s.owner_email
 where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null and lower(auth.jwt()->>'email')=s.owner_email)
$$;
create function public.request_access(ticket uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('request',to_jsonb(c),
 'phone_number',case when c.service in (1,2) and c.payment='paid' and c.status in ('confirmed','completed') then s.contact end,
 'payee',case when c.payment in ('unpaid','retry') and c.status='requested' then s.payee end)
 from public.consultations c cross join practice_private.settings s
 where c.id=ticket and c.user_id=auth.uid()
$$;
create function public.submit_payment(ticket uuid, reference text) returns void language plpgsql security definer set search_path='' as $$
begin
 if reference is null or reference !~ '^[0-9]{12}$' then raise exception 'Invalid UTR'; end if;
 update public.consultations set payment='review',utr=reference,version=version+1
 where id=ticket and user_id=auth.uid() and payment in ('unpaid','retry') and status='requested';
 if not found then raise exception 'Unavailable';end if;
end $$;
create function public.practice_inbox(bucket text,term text,page_no integer) returns setof public.consultations language plpgsql stable security definer set search_path='' as $$
begin
 if not public.practice_admin() then raise exception 'Restricted';end if;
 return query select c.* from public.consultations c where
 (bucket='all' or c.payment=bucket or c.status=bucket or
 (bucket='waiting' and c.service=0 and c.payment='paid' and c.reply is null) or
 (bucket='open' and c.status='confirmed'))
 and (term='' or position(lower(left(term,120)) in lower(concat_ws(' ',c.full_name,c.email,c.id,c.utr,c.phone,c.question)))>0)
 order by c.created_at desc,c.id limit 21 offset greatest(0,page_no)*20;
end $$;
create function public.manage_request(ticket uuid,expected integer,action_name text,message text default null) returns void language plpgsql security definer set search_path='' as $$
declare c public.consultations;
begin
 if not public.practice_admin() then raise exception 'Restricted';end if;
 select * into strict c from public.consultations where id=ticket and version=expected for update;
 if action_name='approve' and c.payment='review' and c.status='requested' and c.user_id<>auth.uid() then
  insert into practice_private.receipts(reference,amount,verified_by) values(c.utr,c.amount,auth.uid());
  c.payment:='paid';c.status:='confirmed';
 elsif action_name='reject' and c.payment='review' then
  c.payment:='retry';
 elsif action_name='reply' and c.payment in ('paid','legacy') and c.status<>'cancelled' and length(trim(message)) between 1 and 6000 then
  c.reply:=trim(message);c.revised_at:=now();
  if c.service=0 then c.status:='completed';end if;
 elsif action_name='complete' and c.payment in ('paid','legacy') and c.status<>'cancelled' and (c.service<>0 or c.reply is not null) then
  c.status:='completed';
 elsif action_name='cancel' and c.payment in ('unpaid','legacy') and c.status='requested' then
  c.status:='cancelled';
 else raise exception 'Invalid transition'; end if;
 update public.consultations set payment=c.payment,status=c.status,reply=c.reply,revised_at=c.revised_at,version=c.version+1 where id=ticket;
end $$;
revoke execute on function public.practice_admin(),public.request_access(uuid),public.submit_payment(uuid,text),public.practice_inbox(text,text,integer),public.manage_request(uuid,integer,text,text) from public,anon;
grant execute on function public.practice_admin(),public.request_access(uuid),public.submit_payment(uuid,text),public.practice_inbox(text,text,integer),public.manage_request(uuid,integer,text,text) to authenticated;
-- Provision practice_private.settings separately via a private database session.
commit;
