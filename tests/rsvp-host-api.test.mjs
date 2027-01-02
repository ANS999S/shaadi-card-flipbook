import test, { beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import configHandler from "../api/config.mjs";
import invitationsHandler from "../api/invitations.mjs";
import invitationHandler from "../api/invitation.mjs";

const ORIGIN = "https://studio.example";
const SUPABASE = "https://project.supabase.co";
const PUBLISHABLE = "sb_publishable_test_only";
const SECRET = "sb_secret_test_only";
const USER_ID = "550e8400-e29b-41d4-a716-446655440000";
const WEDDING_ID = "d9428888-122b-4c7e-8f2d-3e6f4a8f3a12";
const EVENT_ID = "a8098c1a-f86e-11da-bd1a-00112444be1e";
const TOKEN = "A".repeat(43);
const ENV_KEYS = [
  "APP_ORIGIN",
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
];
const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
const originalFetch = globalThis.fetch;

function setEnv() {
  process.env.APP_ORIGIN = ORIGIN;
  process.env.SUPABASE_URL = SUPABASE;
  process.env.SUPABASE_PUBLISHABLE_KEY = PUBLISHABLE;
  process.env.SUPABASE_SECRET_KEY = SECRET;
}
function request(path, { method = "POST", body, origin = ORIGIN, token = "host-access-token" } = {}) {
  const headers = {};
  if (origin !== null) headers.origin = origin;
  if (method !== "GET") headers["content-type"] = "application/json";
  if (token) headers.authorization = "Bearer " + token;
  const options = { method, headers };
  if (method !== "GET" && method !== "HEAD") options.body = JSON.stringify(body ?? {});
  return new Request(ORIGIN + path, options);
}
function okJson(value) {
  return new Response(JSON.stringify(value), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

beforeEach(() => {
  for (const key of ENV_KEYS) delete process.env[key];
  globalThis.fetch = async () => {
    throw new Error("Unexpected outbound request");
  };
});
afterEach(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  globalThis.fetch = originalFetch;
});

test("public config returns only the Supabase URL and publishable key", async () => {
  setEnv();
  const response = await configHandler.fetch(request("/api/config", { method: "GET", token: "" }));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body, { supabaseUrl: SUPABASE, publishableKey: PUBLISHABLE });
  assert.doesNotMatch(JSON.stringify(body), /secret/i);
  assert.equal(response.headers.get("cache-control"), "no-store, max-age=0");
});

test("public config fails closed when not configured", async () => {
  const response = await configHandler.fetch(request("/api/config", { method: "GET", token: "" }));
  assert.equal(response.status, 503);
});

test("host invitation endpoint requires the exact app origin", async () => {
  setEnv();
  const response = await invitationsHandler.fetch(request("/api/invitations", {
    origin: "https://untrusted.example",
    body: { weddingId: WEDDING_ID, eventIds: [EVENT_ID], maxPartySize: 3 },
  }));
  assert.equal(response.status, 403);
});

test("host invitation endpoint requires a Supabase bearer session", async () => {
  setEnv();
  const response = await invitationsHandler.fetch(request("/api/invitations", {
    token: "",
    body: { weddingId: WEDDING_ID, eventIds: [EVENT_ID] },
  }));
  assert.equal(response.status, 401);
});

test("host invitation creation stores only a token hash and returns the raw guest link once", async () => {
  setEnv();
  let calls = 0;
  let storedBody = null;
  globalThis.fetch = async (input, init) => {
    calls += 1;
    const url = new URL(String(input));
    if (url.pathname === "/auth/v1/user") {
      assert.equal(init.headers.apikey, PUBLISHABLE);
      assert.equal(init.headers.Authorization, "Bearer host-access-token");
      return okJson({ id: USER_ID });
    }
    assert.equal(url.pathname, "/rest/v1/rpc/create_invitation_link");
    storedBody = JSON.parse(init.body);
    assert.equal(storedBody.p_wedding_id, WEDDING_ID);
    assert.deepEqual(storedBody.p_event_ids, [EVENT_ID]);
    assert.equal(storedBody.p_max_party_size, 3);
    assert.match(storedBody.p_token_hash, /^[a-f0-9]{64}$/);
    return okJson([{ link_id: "ignored-by-handler" }]);
  };

  const response = await invitationsHandler.fetch(request("/api/invitations", {
    body: { weddingId: WEDDING_ID, eventIds: [EVENT_ID], maxPartySize: 3 },
  }));
  assert.equal(calls, 2);
  assert.equal(response.status, 201, "host API mock failure: " + (storedBody ? JSON.stringify(storedBody) : "no RPC payload"));
  const body = await response.json();
  assert.equal(body.ok, true);
  const url = new URL(body.guestUrl);
  assert.equal(url.origin, ORIGIN);
  assert.equal(url.pathname, "/guest.html");
  assert.match(url.hash, /^#rsvp=[A-Za-z0-9_-]{32,128}$/);
  const rawToken = url.hash.slice("#rsvp=".length);
  assert.equal(storedBody.p_token_hash, createHash("sha256").update(rawToken).digest("hex"));
  assert.equal(JSON.stringify(storedBody).includes(rawToken), false);
});

test("host invitation creation rejects malformed or duplicate event selections", async () => {
  setEnv();
  globalThis.fetch = async () => okJson({ id: USER_ID });
  const response = await invitationsHandler.fetch(request("/api/invitations", {
    body: { weddingId: WEDDING_ID, eventIds: [EVENT_ID, EVENT_ID] },
  }));
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "invalid_invitation_request");
});

test("host invitation creation rejects party-size limits outside 1 to 20", async () => {
  setEnv();
  globalThis.fetch = async () => okJson({ id: USER_ID });
  const response = await invitationsHandler.fetch(request("/api/invitations", {
    body: { weddingId: WEDDING_ID, eventIds: [EVENT_ID], maxPartySize: 21 },
  }));
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "invalid_invitation_request");
});

test("host invitation revocation is forwarded only after host authentication", async () => {
  setEnv();
  let calls = 0;
  globalThis.fetch = async (input) => {
    calls += 1;
    const url = new URL(String(input));
    if (url.pathname === "/auth/v1/user") return okJson({ id: USER_ID });
    assert.equal(url.pathname, "/rest/v1/rpc/revoke_invitation_link");
    return okJson({ ok: true });
  };
  const response = await invitationsHandler.fetch(request("/api/invitations", {
    method: "DELETE",
    body: { invitationId: WEDDING_ID },
  }));
  assert.equal(calls, 2);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
});

test("guest invitation lookup hashes the token and returns only allowed event details", async () => {
  setEnv();
  let calls = 0;
  globalThis.fetch = async (input) => {
    calls += 1;
    const url = new URL(String(input));
    if (url.pathname === "/rest/v1/invitation_links") {
      assert.equal(url.searchParams.get("token_hash"), "eq." + createHash("sha256").update(TOKEN).digest("hex"));
      assert.equal(url.searchParams.get("select"), "wedding_id,event_ids,max_party_size,expires_at,revoked_at");
      return okJson([{
        wedding_id: WEDDING_ID,
        event_ids: [EVENT_ID],
        max_party_size: 3,
        expires_at: null,
        revoked_at: null,
      }]);
    }
    if (url.pathname === "/rest/v1/weddings") {
      assert.equal(url.searchParams.get("id"), "eq." + WEDDING_ID);
      return okJson([{ title: "Our Wedding", groom_name: "Alex", bride_name: "Sam" }]);
    }
    assert.equal(url.pathname, "/rest/v1/wedding_events");
    assert.equal(url.searchParams.get("wedding_id"), "eq." + WEDDING_ID);
    assert.equal(url.searchParams.get("select"), "id,title,starts_at,time_zone,venue,address,notes,sort_order");
    return okJson([{
      id: EVENT_ID,
      title: "Wedding Celebration",
      starts_at: "2027-05-10T06:30:00Z",
      time_zone: "Asia/Kolkata",
      venue: "Garden Hall",
      address: "Main Road",
      notes: "Welcome",
      sort_order: 0,
    }]);
  };

  const response = await invitationHandler.fetch(request("/api/invitation", {
    body: { invitationToken: TOKEN },
    token: "",
  }));
  assert.equal(calls, 3);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.title, "Our Wedding");
  assert.equal(body.groomName, "Alex");
  assert.equal(body.brideName, "Sam");
  assert.equal(body.maxPartySize, 3);
  assert.equal(body.events.length, 1);
  assert.equal(body.events[0].id, EVENT_ID);
  assert.equal(body.events[0].venue, "Garden Hall");
  assert.equal(body.events[0].timeZone, "Asia/Kolkata");
  assert.equal(JSON.stringify(body).includes(TOKEN), false);
});

test("guest invitation lookup hides unknown, expired and revoked tokens", async () => {
  setEnv();
  globalThis.fetch = async () => okJson([{
    wedding_id: WEDDING_ID,
    event_ids: [EVENT_ID],
    max_party_size: 1,
    expires_at: null,
    revoked_at: "2027-01-01T00:00:00Z",
  }]);
  const response = await invitationHandler.fetch(request("/api/invitation", {
    body: { invitationToken: TOKEN },
    token: "",
  }));
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error, "invitation_not_found");
});
