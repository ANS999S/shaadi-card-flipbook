import test, { beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import rsvpHandler from "../api/rsvp.mjs";

const ORIGIN = "https://studio.example";
const TOKEN = "A".repeat(43);
const IP = "203.0.113.42";
const EVENT_ID = "550e8400-e29b-41d4-a716-446655440000";
const ENV_KEYS = [
  "APP_ORIGIN",
  "SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
  "RSVP_RATE_LIMIT_SECRET",
];
const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
const originalFetch = globalThis.fetch;

function validPayload(overrides = {}) {
  return {
    invitationToken: TOKEN,
    guestName: "Alex Guest",
    guestCount: 2,
    note: "See you there.",
    responses: [{ eventId: EVENT_ID, response: "yes" }],
    ...overrides,
  };
}

function makeRequest({ method = "POST", origin = ORIGIN, contentType = "application/json", body, vercelIp } = {}) {
  const headers = {};
  if (origin !== null) headers.origin = origin;
  if (contentType !== null) headers["content-type"] = contentType;
  headers["x-forwarded-for"] = `${IP}, 10.0.0.5`;
  if (vercelIp) headers["x-vercel-forwarded-for"] = vercelIp;
  const options = { method, headers };
  if (method !== "GET" && method !== "HEAD") {
    options.body = body === undefined ? JSON.stringify(validPayload()) : body;
  }
  return new Request(`${ORIGIN}/api/rsvp`, options);
}

function configureBackend() {
  process.env.APP_ORIGIN = ORIGIN;
  process.env.SUPABASE_URL = "https://project.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "sb_secret_test_only";
  process.env.RSVP_RATE_LIMIT_SECRET = "separate-test-rate-limit-secret";
}

beforeEach(() => {
  for (const key of ENV_KEYS) delete process.env[key];
  process.env.APP_ORIGIN = ORIGIN;
  globalThis.fetch = async () => {
    throw new Error("Unexpected outbound request in RSVP API test");
  };
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  globalThis.fetch = originalFetch;
});

test("rejects methods other than POST without contacting the database", async () => {
  const response = await rsvpHandler.fetch(makeRequest({ method: "GET" }));
  assert.equal(response.status, 405);
  assert.equal((await response.json()).error, "method_not_allowed");
});

test("rejects missing or unexpected request origins", async () => {
  const missing = await rsvpHandler.fetch(makeRequest({ origin: null }));
  assert.equal(missing.status, 403);

  const unexpected = await rsvpHandler.fetch(makeRequest({ origin: "https://attacker.example" }));
  assert.equal(unexpected.status, 403);
});

test("requires a JSON request body", async () => {
  const response = await rsvpHandler.fetch(makeRequest({ contentType: "text/plain" }));
  assert.equal(response.status, 415);
  assert.equal((await response.json()).error, "json_required");
});

test("rejects oversized payloads before parsing", async () => {
  const response = await rsvpHandler.fetch(makeRequest({ body: "x".repeat(10_001) }));
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error, "request_too_large");
});

test("returns a client error for malformed JSON", async () => {
  const response = await rsvpHandler.fetch(makeRequest({ body: "{" }));
  assert.equal(response.status, 400);
});

test("does not call Supabase when server configuration is incomplete", async () => {
  const response = await rsvpHandler.fetch(makeRequest());
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "rsvp_service_not_configured");
});

test("hashes invitation tokens and IP addresses before forwarding to Supabase", async () => {
  configureBackend();
  let called = false;

  globalThis.fetch = async (input, init) => {
    called = true;
    assert.equal(String(input), "https://project.supabase.co/rest/v1/rpc/submit_public_rsvp");
    assert.equal(init.method, "POST");
    assert.equal(init.headers.apikey, "sb_secret_test_only");
    assert.equal(init.headers.Authorization, "Bearer sb_secret_test_only");

    const body = JSON.parse(init.body);
    assert.equal(body.p_token_hash, createHash("sha256").update(TOKEN).digest("hex"));
    assert.equal(
      body.p_ip_hash,
      createHmac("sha256", process.env.RSVP_RATE_LIMIT_SECRET).update(IP).digest("hex"),
    );
    assert.notEqual(body.p_token_hash, TOKEN);
    assert.doesNotMatch(init.body, new RegExp(TOKEN));
    assert.doesNotMatch(init.body, new RegExp(IP.replaceAll(".", "\\.")));
    assert.equal(body.p_guest_name, "Alex Guest");
    assert.equal(body.p_guest_count, 2);
    assert.deepEqual(body.p_responses, [{ event_id: EVENT_ID, response: "yes" }]);

    return new Response(JSON.stringify({ status: "submitted" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  const response = await rsvpHandler.fetch(makeRequest());
  assert.equal(called, true);
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(response.headers.get("cache-control"), "no-store, max-age=0");
});

test("prefers Vercel's validated public client IP header for rate limiting", async () => {
  configureBackend();
  const vercelIp = "198.51.100.27";
  globalThis.fetch = async (_input, init) => {
    const body = JSON.parse(init.body);
    assert.equal(
      body.p_ip_hash,
      createHmac("sha256", process.env.RSVP_RATE_LIMIT_SECRET).update(vercelIp).digest("hex"),
    );
    return new Response(JSON.stringify({ status: "submitted" }), { status: 200 });
  };

  const response = await rsvpHandler.fetch(makeRequest({ vercelIp }));
  assert.equal(response.status, 201);
});

test("maps the database rate-limit response to HTTP 429", async () => {
  configureBackend();
  globalThis.fetch = async () => new Response(JSON.stringify({ status: "rate_limited" }), { status: 200 });

  const response = await rsvpHandler.fetch(makeRequest());
  assert.equal(response.status, 429);
  assert.equal((await response.json()).error, "too_many_requests");
});

test("maps an invitation party-size violation to a clear client error", async () => {
  configureBackend();
  globalThis.fetch = async () => new Response(JSON.stringify({ status: "invalid_guest_count" }), { status: 200 });

  const response = await rsvpHandler.fetch(makeRequest());
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "invalid_guest_count");
});

test("hides database failure details behind a generic service error", async () => {
  configureBackend();
  globalThis.fetch = async () => new Response("sensitive database detail", { status: 500 });

  const response = await rsvpHandler.fetch(makeRequest());
  assert.equal(response.status, 502);
  const body = await response.text();
  assert.match(body, /rsvp_service_unavailable/);
  assert.doesNotMatch(body, /sensitive database detail/);
});
