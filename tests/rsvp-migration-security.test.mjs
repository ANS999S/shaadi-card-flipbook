import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const baseMigration = readFileSync(
  new URL("../supabase/migrations/20270102000100_wedding_events_rsvp.sql", import.meta.url),
  "utf8",
);
const hostMigration = readFileSync(
  new URL("../supabase/migrations/20270102000200_host_invitation_management.sql", import.meta.url),
  "utf8",
);
const migration = baseMigration + "\\n" + hostMigration;

test("invitation links enforce a bounded guest party size", () => {
  assert.match(migration, /add column if not exists max_party_size smallint not null default 1 check \(max_party_size between 1 and 20\)/);
  assert.match(migration, /p_max_party_size is null or p_max_party_size not between 1 and 20/);
  assert.match(migration, /p_guest_count > v_invite\.max_party_size/);
  assert.match(migration, /jsonb_build_object\('status', 'invalid_guest_count'\)/);
  assert.match(migration, /jsonb_array_length\(p_responses\) <> cardinality\(v_invite\.event_ids\)/);
});

test("host invitation creation checks the signed-in owner and selected event ownership", () => {
  assert.match(migration, /if auth\.uid\(\) is null then/);
  assert.match(migration, /w\.owner_id = auth\.uid\(\)/);
  assert.match(migration, /e\.wedding_id = p_wedding_id and e\.id = any\(p_event_ids\)/);
  assert.match(migration, /grant execute on function public\.create_invitation_link[\s\S]*to authenticated/);
});

test("wedding event rows preserve their venue timezone", () => {
  assert.ok(migration.includes("add column if not exists time_zone text not null default 'Asia/Kolkata'"));
});

test("raw invitation token hashes and service-only RSVP execution remain protected", () => {
  assert.match(migration, /token_hash text not null unique check \(token_hash ~ '\^\[a-f0-9\]\{64\}\$'\)/);
  assert.match(migration, /grant select \(id, wedding_id, event_ids, max_party_size, expires_at, revoked_at, created_at\)/);
  assert.doesNotMatch(migration, /grant select \([^\n]*token_hash/);
  assert.match(migration, /revoke all on function public\.submit_public_rsvp[\s\S]*from public, anon, authenticated/);
  assert.match(migration, /grant execute on function public\.submit_public_rsvp[\s\S]*to service_role/);
});

test("the replacement RSVP function validates token and IP digests", () => {
  assert.match(migration, /length\(p_token_hash\) <> 64 or p_token_hash ~ '\[\^a-f0-9\]'/);
  assert.match(migration, /length\(p_ip_hash\) <> 64 or p_ip_hash ~ '\[\^a-f0-9\]'/);
  assert.match(migration, /create or replace function public\.submit_public_rsvp/);
  assert.match(migration, /set search_path = ''/);
});
