-- Host-controlled invitation link issuance with column-level protection.
begin;

alter table public.weddings
  add column if not exists groom_name text not null default '' check (char_length(groom_name) <= 80),
  add column if not exists bride_name text not null default '' check (char_length(bride_name) <= 80);

alter table public.invitation_links
  add column if not exists max_party_size smallint not null default 1 check (max_party_size between 1 and 20);

alter table public.wedding_events
  add column if not exists time_zone text not null default 'Asia/Kolkata'
  check (char_length(time_zone) between 1 and 64);

-- Hosts may inspect link metadata but cannot read token hashes or write links directly.
revoke all on public.invitation_links from anon, authenticated;
grant select (id, wedding_id, event_ids, max_party_size, expires_at, revoked_at, created_at)
  on public.invitation_links to authenticated;

drop function if exists public.create_invitation_link(uuid, text, uuid[], timestamptz);

create or replace function public.create_invitation_link(
  p_wedding_id uuid,
  p_token_hash text,
  p_event_ids uuid[],
  p_expires_at timestamptz default null,
  p_max_party_size integer default 1
)
returns table(link_id uuid, event_ids uuid[], expires_at timestamptz, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_link_id uuid;
  v_event_count integer;
begin
  if auth.uid() is null then
    raise exception using errcode = 'P0001', message = 'not_authenticated';
  end if;
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    raise exception using errcode = 'P0001', message = 'invalid_invitation';
  end if;
  if coalesce(cardinality(p_event_ids), 0) not between 1 and 8
     or exists (select 1 from unnest(p_event_ids) as item(event_id) where event_id is null)
     or (select count(distinct event_id) from unnest(p_event_ids) as item(event_id)) <> cardinality(p_event_ids) then
    raise exception using errcode = 'P0001', message = 'invalid_event_selection';
  end if;
  if p_expires_at is not null and p_expires_at <= now() then
    raise exception using errcode = 'P0001', message = 'invalid_expiry';
  end if;
  if p_max_party_size is null or p_max_party_size not between 1 and 20 then
    raise exception using errcode = 'P0001', message = 'invalid_party_size_limit';
  end if;
  if not exists (
    select 1 from public.weddings w
    where w.id = p_wedding_id and w.owner_id = auth.uid()
  ) then
    raise exception using errcode = 'P0001', message = 'not_found';
  end if;

  select count(*) into v_event_count
  from public.wedding_events e
  where e.wedding_id = p_wedding_id and e.id = any(p_event_ids);
  if v_event_count <> cardinality(p_event_ids) then
    raise exception using errcode = 'P0001', message = 'invalid_event_selection';
  end if;

  insert into public.invitation_links (wedding_id, token_hash, event_ids, expires_at, max_party_size)
  values (p_wedding_id, p_token_hash, p_event_ids, p_expires_at, p_max_party_size)
  returning id into v_link_id;

  return query
    select l.id, l.event_ids, l.expires_at, l.created_at
    from public.invitation_links l
    where l.id = v_link_id;
end;
$function$;

create or replace function public.revoke_invitation_link(p_link_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_link_id uuid;
begin
  if auth.uid() is null then
    raise exception using errcode = 'P0001', message = 'not_authenticated';
  end if;

  update public.invitation_links l
  set revoked_at = now()
  where l.id = p_link_id
    and l.revoked_at is null
    and exists (
      select 1 from public.weddings w
      where w.id = l.wedding_id and w.owner_id = auth.uid()
    )
  returning l.id into v_link_id;

  if v_link_id is null then
    return jsonb_build_object('ok', false);
  end if;
  return jsonb_build_object('ok', true);
end;
$function$;

revoke all on function public.create_invitation_link(uuid, text, uuid[], timestamptz, integer) from public, anon;
grant execute on function public.create_invitation_link(uuid, text, uuid[], timestamptz, integer) to authenticated;
revoke all on function public.revoke_invitation_link(uuid) from public, anon;
grant execute on function public.revoke_invitation_link(uuid) to authenticated;


-- Enforce the party-size cap from the invitation link inside the database.
create or replace function public.submit_public_rsvp(
  p_token_hash text,
  p_guest_name text,
  p_guest_count integer,
  p_note text,
  p_responses jsonb,
  p_ip_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_invite public.invitation_links%rowtype;
  v_attempts integer;
  v_rsvp_id uuid;
  v_item jsonb;
  v_event_id uuid;
  v_response text;
  v_seen uuid[] := '{}'::uuid[];
begin
  if p_token_hash is null or length(p_token_hash) <> 64 or p_token_hash ~ '[^a-f0-9]'
     or p_ip_hash is null or length(p_ip_hash) <> 64 or p_ip_hash ~ '[^a-f0-9]' then
    raise exception using errcode = 'P0001', message = 'invalid_rsvp';
  end if;
  if p_guest_name is null or char_length(btrim(p_guest_name)) not between 2 and 80
     or p_guest_name ~ '[[:cntrl:]]'
     or p_guest_count is null or p_guest_count not between 1 and 20
     or (p_note is not null and char_length(p_note) > 500) then
    raise exception using errcode = 'P0001', message = 'invalid_rsvp';
  end if;
  if jsonb_typeof(p_responses) is distinct from 'array' then
    raise exception using errcode = 'P0001', message = 'invalid_rsvp';
  end if;
  if jsonb_array_length(p_responses) not between 1 and 8 then
    raise exception using errcode = 'P0001', message = 'invalid_rsvp';
  end if;

  insert into private.rsvp_rate_limits (ip_hash, bucket_start, attempts)
  values (p_ip_hash, date_trunc('hour', now()), 1)
  on conflict (ip_hash, bucket_start)
  do update set attempts = private.rsvp_rate_limits.attempts + 1
  returning attempts into v_attempts;
  if v_attempts > 8 then
    return jsonb_build_object('status', 'rate_limited');
  end if;

  select * into v_invite from public.invitation_links
  where token_hash = p_token_hash and revoked_at is null
    and (expires_at is null or expires_at > now());
  if not found then
    return jsonb_build_object('status', 'invalid_invitation');
  end if;
  if p_guest_count > v_invite.max_party_size then
    return jsonb_build_object('status', 'invalid_guest_count');
  end if;
  -- A reply must include exactly one answer for every event on this invitation.
  if jsonb_array_length(p_responses) <> cardinality(v_invite.event_ids) then
    return jsonb_build_object('status', 'invalid_event');
  end if;

  for v_item in select value from jsonb_array_elements(p_responses)
  loop
    if jsonb_typeof(v_item) is distinct from 'object' then
      return jsonb_build_object('status', 'invalid_rsvp');
    end if;
    begin
      v_event_id := (v_item ->> 'event_id')::uuid;
    exception when others then
      return jsonb_build_object('status', 'invalid_event');
    end;
    v_response := v_item ->> 'response';
    if v_response is null or v_response not in ('yes', 'no', 'maybe')
       or not (v_event_id = any(v_invite.event_ids))
       or not exists (select 1 from public.wedding_events e where e.id = v_event_id and e.wedding_id = v_invite.wedding_id)
       or v_event_id = any(v_seen) then
      return jsonb_build_object('status', 'invalid_event');
    end if;
    v_seen := array_append(v_seen, v_event_id);
  end loop;

  insert into public.guest_rsvps (wedding_id, guest_name, guest_count, note)
  values (v_invite.wedding_id, btrim(p_guest_name), p_guest_count, nullif(btrim(coalesce(p_note, '')), ''))
  returning id into v_rsvp_id;

  for v_item in select value from jsonb_array_elements(p_responses)
  loop
    v_event_id := (v_item ->> 'event_id')::uuid;
    v_response := v_item ->> 'response';
    insert into public.rsvp_event_responses (rsvp_id, event_id, response)
    values (v_rsvp_id, v_event_id, v_response);
  end loop;
  return jsonb_build_object('status', 'submitted');
end;
$function$;

revoke all on function public.submit_public_rsvp(text, text, integer, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.submit_public_rsvp(text, text, integer, text, jsonb, text) to service_role;

commit;
