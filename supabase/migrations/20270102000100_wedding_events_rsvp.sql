-- Shaadi Card Studio: multi-event invitations and private RSVP storage.
-- Apply through the Supabase SQL editor or Supabase CLI after creating a project.
begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 80),
  starts_at timestamptz not null,
  venue text not null default '' check (char_length(venue) <= 120),
  address text not null default '' check (char_length(address) <= 300),
  notes text not null default '' check (char_length(notes) <= 500),
  sort_order smallint not null default 0 check (sort_order between 0 and 50),
  created_at timestamptz not null default now()
);
create table if not exists public.invitation_links (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  event_ids uuid[] not null default '{}'::uuid[],
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.guest_rsvps (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  guest_name text not null check (char_length(btrim(guest_name)) between 2 and 80),
  guest_count smallint not null check (guest_count between 1 and 20),
  note text check (note is null or char_length(note) <= 500),
  created_at timestamptz not null default now()
);
create table if not exists public.rsvp_event_responses (
  id uuid primary key default gen_random_uuid(),
  rsvp_id uuid not null references public.guest_rsvps(id) on delete cascade,
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  response text not null check (response in ('yes', 'no', 'maybe')),
  unique (rsvp_id, event_id)
);
create table if not exists private.rsvp_rate_limits (
  ip_hash text not null check (ip_hash ~ '^[a-f0-9]{64}$'),
  bucket_start timestamptz not null,
  attempts integer not null check (attempts >= 1),
  primary key (ip_hash, bucket_start)
);

create index if not exists wedding_events_wedding_sort_idx on public.wedding_events (wedding_id, sort_order, starts_at);
create index if not exists invitation_links_wedding_idx on public.invitation_links (wedding_id);
create index if not exists guest_rsvps_wedding_created_idx on public.guest_rsvps (wedding_id, created_at desc);
create index if not exists rsvp_event_responses_event_idx on public.rsvp_event_responses (event_id);

alter table public.weddings enable row level security;
alter table public.wedding_events enable row level security;
alter table public.invitation_links enable row level security;
alter table public.guest_rsvps enable row level security;
alter table public.rsvp_event_responses enable row level security;

create policy "Hosts manage their weddings" on public.weddings for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Hosts manage their wedding events" on public.wedding_events for all to authenticated
  using (exists (select 1 from public.weddings w where w.id = wedding_events.wedding_id and w.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.weddings w where w.id = wedding_events.wedding_id and w.owner_id = (select auth.uid())));

create policy "Hosts manage their invitation links" on public.invitation_links for all to authenticated
  using (exists (select 1 from public.weddings w where w.id = invitation_links.wedding_id and w.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.weddings w where w.id = invitation_links.wedding_id and w.owner_id = (select auth.uid())));

create policy "Hosts read their guest RSVPs" on public.guest_rsvps for select to authenticated
  using (exists (select 1 from public.weddings w where w.id = guest_rsvps.wedding_id and w.owner_id = (select auth.uid())));

create policy "Hosts read their RSVP event responses" on public.rsvp_event_responses for select to authenticated
  using (exists (
    select 1 from public.guest_rsvps r
    join public.weddings w on w.id = r.wedding_id
    where r.id = rsvp_event_responses.rsvp_id and w.owner_id = (select auth.uid())
  ));

grant select, insert, update, delete on public.weddings, public.wedding_events, public.invitation_links to authenticated;
revoke all on public.guest_rsvps, public.rsvp_event_responses from anon, authenticated;
grant select on public.guest_rsvps, public.rsvp_event_responses to authenticated;
revoke all on private.rsvp_rate_limits from public, anon, authenticated;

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
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$'
     or p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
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

  -- Hashes only are stored; raw client IP addresses are never persisted.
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

  for v_item in select value from jsonb_array_elements(p_responses)
  loop
    if jsonb_typeof(v_item) is distinct from 'object' then
      raise exception using errcode = 'P0001', message = 'invalid_rsvp';
    end if;
    begin
      v_event_id := (v_item ->> 'event_id')::uuid;
    exception when others then
      raise exception using errcode = 'P0001', message = 'invalid_event';
    end;
    v_response := v_item ->> 'response';
    if v_response is null or v_response not in ('yes', 'no', 'maybe')
       or not (v_event_id = any(v_invite.event_ids))
       or not exists (select 1 from public.wedding_events e where e.id = v_event_id and e.wedding_id = v_invite.wedding_id)
       or v_event_id = any(v_seen) then
      raise exception using errcode = 'P0001', message = 'invalid_event';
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
