-- One shared, public room. No email, IP or guest key is stored in the table.
create schema pleaseopen_private;
revoke all on schema pleaseopen_private from public, anon, authenticated;
grant usage on schema pleaseopen_private to anon, authenticated;

create table public.community_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default clock_timestamp(),
  sender text not null check (sender ~ '^[0-9a-f]{12}$'),
  nickname text not null check (char_length(nickname) between 1 and 18),
  body text not null check (char_length(body) between 1 and 240)
);
create index community_sender_time on public.community_messages(sender, created_at desc);
alter table public.community_messages enable row level security;
revoke all on public.community_messages from public, anon, authenticated;
grant select on public.community_messages to anon, authenticated;
create policy community_read on public.community_messages for select to anon, authenticated using (true);

-- A random per-browser guest key maps to a stable, non-secret public tag.
-- Only this function sets identity and time. Serialize writes for the room limits.
create function pleaseopen_private.send_message(guest_key text, nickname text, body text)
returns public.community_messages language plpgsql security definer set search_path = '' as $$
declare
  tag text;
  msg public.community_messages;
  sent_at timestamptz;
begin
  if guest_key is null or guest_key !~ '^[0-9a-f]{64}$'
    or nickname is null or char_length(nickname) not between 1 and 18
    or body is null or char_length(body) not between 1 and 240
    or nickname !~ '[^[:space:]]' or body !~ '[^[:space:]]'
    or (nickname || body) ~ U&'[[:cntrl:]\200B-\200F\202A-\202E\2060-\206F\FEFF]' then
    raise exception 'invalid_message' using errcode = '22023';
  end if;
  tag := left(encode(sha256(convert_to(guest_key, 'UTF8')), 'hex'),12);
  if not pg_try_advisory_xact_lock(839174516) then
    raise exception 'slow_down';
  end if;
  sent_at := clock_timestamp();
  if exists(select 1 from public.community_messages m
            where m.sender = tag and m.created_at > sent_at - interval '3 seconds')
    or exists(select 1 from public.community_messages m
              where m.created_at > sent_at - interval '10 seconds' offset 29) then
    raise exception 'slow_down';
  end if;
  insert into public.community_messages(sender,nickname,body,created_at)
    values(tag,btrim(nickname),btrim(body),sent_at) returning * into msg;
  delete from public.community_messages where id <=
    (select id from public.community_messages order by id desc offset 500 limit 1);
  return msg;
end;
$$;
revoke all on function pleaseopen_private.send_message(text,text,text) from public, anon, authenticated;
grant execute on function pleaseopen_private.send_message(text,text,text) to anon, authenticated;

create function public.send_community_message(guest_key text, nickname text, body text)
returns public.community_messages language sql security invoker set search_path = '' as $$
  select pleaseopen_private.send_message($1,$2,$3);
$$;
revoke all on function public.send_community_message(text,text,text) from public, anon, authenticated;
grant execute on function public.send_community_message(text,text,text) to anon, authenticated;

alter publication supabase_realtime add table public.community_messages;
