import { createHash } from "node:crypto";

const HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};
const TOKEN_RE = /^[A-Za-z0-9_-]{32,128}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function reply(status, body) {
  return new Response(JSON.stringify(body), { status, headers: HEADERS });
}
function expectedOrigin() {
  try {
    const value = process.env.APP_ORIGIN;
    return value ? new URL(value).origin : null;
  } catch {
    return null;
  }
}
async function readPayload(request) {
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return { error: "json_required" };
  }
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > 2_000) return { error: "request_too_large" };
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return { error: "invalid_request" };
    const token = typeof value.invitationToken === "string" ? value.invitationToken : "";
    if (!TOKEN_RE.test(token)) return { error: "invalid_invitation_token" };
    return { token };
  } catch {
    return { error: "invalid_request" };
  }
}
async function supabaseGet(path, supabaseUrl, secretKey) {
  return fetch(new URL(path, supabaseUrl), {
    method: "GET",
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
    },
    signal: AbortSignal.timeout(8_000),
  });
}

export default {
  async fetch(request) {
    if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
    const origin = expectedOrigin();
    if (!origin || request.headers.get("origin") !== origin) return reply(403, { error: "origin_not_allowed" });

    const parsed = await readPayload(request);
    if (parsed.error) {
      const status = parsed.error === "json_required" ? 415 : parsed.error === "request_too_large" ? 413 : 400;
      return reply(status, { error: parsed.error });
    }

    const rawUrl = process.env.SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    let supabaseUrl;
    try {
      supabaseUrl = new URL(rawUrl || "");
      if (supabaseUrl.protocol !== "https:" || !secretKey) throw new Error("invalid_config");
    } catch {
      return reply(503, { error: "invitation_service_not_configured" });
    }

    try {
      const tokenHash = createHash("sha256").update(parsed.token).digest("hex");
      const inviteQuery = new URL("/rest/v1/invitation_links", supabaseUrl);
      inviteQuery.searchParams.set("token_hash", `eq.${tokenHash}`);
      inviteQuery.searchParams.set("select", "wedding_id,event_ids,max_party_size,expires_at,revoked_at");
      inviteQuery.searchParams.set("limit", "1");
      const inviteResponse = await supabaseGet(inviteQuery.toString(), supabaseUrl, secretKey);
      if (!inviteResponse.ok) return reply(502, { error: "invitation_service_unavailable" });
      const invitations = await inviteResponse.json();
      const invite = Array.isArray(invitations) ? invitations[0] : null;
      if (!invite || invite.revoked_at || (invite.expires_at && new Date(invite.expires_at).getTime() <= Date.now())) {
        return reply(404, { error: "invitation_not_found" });
      }
      if (!UUID_RE.test(invite.wedding_id) || !Array.isArray(invite.event_ids)
        || invite.event_ids.length < 1 || invite.event_ids.length > 8
        || !invite.event_ids.every((id) => typeof id === "string" && UUID_RE.test(id))
        || !Number.isInteger(invite.max_party_size) || invite.max_party_size < 1 || invite.max_party_size > 20) {
        return reply(404, { error: "invitation_not_found" });
      }

      const weddingQuery = new URL("/rest/v1/weddings", supabaseUrl);
      weddingQuery.searchParams.set("id", `eq.${invite.wedding_id}`);
      weddingQuery.searchParams.set("select", "title,groom_name,bride_name");
      weddingQuery.searchParams.set("limit", "1");
      const weddingResponse = await supabaseGet(weddingQuery.toString(), supabaseUrl, secretKey);
      if (!weddingResponse.ok) return reply(502, { error: "invitation_service_unavailable" });
      const weddings = await weddingResponse.json();
      const wedding = Array.isArray(weddings) ? weddings[0] : null;
      if (!wedding) return reply(404, { error: "invitation_not_found" });

      const eventQuery = new URL("/rest/v1/wedding_events", supabaseUrl);
      eventQuery.searchParams.set("id", `in.(${invite.event_ids.join(",")})`);
      eventQuery.searchParams.set("wedding_id", `eq.${invite.wedding_id}`);
      eventQuery.searchParams.set("select", "id,title,starts_at,time_zone,venue,address,notes,sort_order");
      eventQuery.searchParams.set("order", "sort_order.asc,starts_at.asc");
      const eventResponse = await supabaseGet(eventQuery.toString(), supabaseUrl, secretKey);
      if (!eventResponse.ok) return reply(502, { error: "invitation_service_unavailable" });
      const events = await eventResponse.json();
      if (!Array.isArray(events) || events.length !== invite.event_ids.length) {
        return reply(404, { error: "invitation_not_found" });
      }

      return reply(200, {
        ok: true,
        title: typeof wedding.title === "string" ? wedding.title.slice(0, 100) : "Wedding invitation",
        groomName: typeof wedding.groom_name === "string" ? wedding.groom_name.slice(0, 80) : "",
        brideName: typeof wedding.bride_name === "string" ? wedding.bride_name.slice(0, 80) : "",
        maxPartySize: invite.max_party_size,
        events: events.map((event) => ({
          id: event.id,
          title: String(event.title || "").slice(0, 80),
          startsAt: event.starts_at,
          timeZone: typeof event.time_zone === "string" ? event.time_zone : "Asia/Kolkata",
          venue: String(event.venue || "").slice(0, 120),
          address: String(event.address || "").slice(0, 300),
          note: String(event.notes || "").slice(0, 500),
        })),
      });
    } catch {
      return reply(502, { error: "invitation_service_unavailable" });
    }
  },
};
