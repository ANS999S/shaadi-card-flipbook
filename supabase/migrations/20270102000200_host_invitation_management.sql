-- Host-controlled invitation link issuance with column-level protection.
begin;

alter table public.weddings
  add column if not exists groom_name text not null default '' check (char_length(groom_name) <= 80),
  add column if not exists bride_name text not null default '' check (char_length(bride_name) <= 80);

-- Hosts may inspect link metadata but cannot read token hashes or write links directly.
revoke all on public.invitation_links from anon, authenticated;
grant select (id, wedding_id, event_ids, expires_at, revoked_at, created_at)
  on public.invitation_links to authenticated;

create or replace function public.create_invitation_link(
  p_wedding_id uuid,
  p_token_hash text,
  p_event_ids uuid[],
  p_expires_at timestamptz default null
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

  insert into public.invitation_links (wedding_id, token_hash, event_ids, expires_at)
  values (p_wedding_id, p_token_hash, p_event_ids, p_expires_at)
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

revoke all on function public.create_invitation_link(uuid, text, uuid[], timestamptz) from public, anon;
grant execute on function public.create_invitation_link(uuid, text, uuid[], timestamptz) to authenticated;
revoke all on function public.revoke_invitation_link(uuid) from public, anon;
grant execute on function public.revoke_invitation_link(uuid) to authenticated;

commit;
