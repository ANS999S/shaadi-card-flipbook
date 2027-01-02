import { createHash, createHmac } from "node:crypto";
import { isIP } from "node:net";
import { validateRsvpPayload } from "../lib/rsvp-validation.mjs";

const NO_STORE = {
  "Cache-Control": "no-store, max-age=0",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

function reply(status, body) {
  return new Response(JSON.stringify(body), { status, headers: NO_STORE });
}

function readExpectedOrigin() {
  const configured = process.env.APP_ORIGIN;
  if (!configured) return null;
  try { return new URL(configured).origin; } catch { return null; }
}

export default {
  async fetch(request) {
    if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
    const expectedOrigin = readExpectedOrigin();
    const requestOrigin = request.headers.get("origin");
    if (!expectedOrigin || !requestOrigin || requestOrigin !== expectedOrigin) return reply(403, { error: "origin_not_allowed" });
    if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) return reply(415, { error: "json_required" });

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 10_000) return reply(413, { error: "request_too_large" });

    let payload;
    try { payload = validateRsvpPayload(JSON.parse(rawBody)); }
    catch (error) { return reply(400, { error: error instanceof Error ? error.message : "invalid_request" }); }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
    const rateLimitSecret = process.env.RSVP_RATE_LIMIT_SECRET;
    if (!supabaseUrl || !supabaseSecret || !rateLimitSecret) return reply(503, { error: "rsvp_service_not_configured" });

    let databaseUrl;
    try {
      databaseUrl = new URL(supabaseUrl);
      if (databaseUrl.protocol !== "https:") throw new Error("https_required");
    } catch { return reply(503, { error: "rsvp_service_not_configured" }); }

    // Vercel supplies the public client IP in x-vercel-forwarded-for.
    // Validate it before hashing; never store the raw address.
    const forwardedIp = request.headers.get("x-vercel-forwarded-for")
      || request.headers.get("x-forwarded-for")
      || request.headers.get("x-real-ip")
      || "";
    const ipCandidate = forwardedIp.split(",")[0].trim();
    const rawIp = isIP(ipCandidate) ? ipCandidate : "unknown";
    const ipHash = createHmac("sha256", rateLimitSecret).update(rawIp).digest("hex");
    const tokenHash = createHash("sha256").update(payload.invitationToken).digest("hex");

    try {
      const response = await fetch(new URL("/rest/v1/rpc/submit_public_rsvp", databaseUrl), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": supabaseSecret,
          "Authorization": `Bearer ${supabaseSecret}`,
        },
        body: JSON.stringify({
          p_token_hash: tokenHash,
          p_guest_name: payload.guestName,
          p_guest_count: payload.guestCount,
          p_note: payload.note || null,
          p_responses: payload.responses,
          p_ip_hash: ipHash,
        }),
        signal: AbortSignal.timeout(8_000),
      });
      const responseText = await response.text();
      let result = null;
      try { result = JSON.parse(responseText); } catch { result = null; }
      if (response.ok && result?.status === 'submitted') return reply(201, { ok: true });
      if (response.ok && result?.status === 'rate_limited') return reply(429, { error: 'too_many_requests' });
      if (response.ok && result?.status === 'invalid_invitation') return reply(404, { error: 'invitation_not_found' });
      if (response.ok && result?.status === 'invalid_guest_count') return reply(400, { error: 'invalid_guest_count' });
      const dbMessage = responseText.slice(0, 3_000);
      if (dbMessage.includes("rate_limited")) return reply(429, { error: "too_many_requests" });
      if (dbMessage.includes("invalid_invitation")) return reply(404, { error: "invitation_not_found" });
      if (dbMessage.includes("invalid_event")) return reply(400, { error: "invalid_event_selection" });
      if (dbMessage.includes("invalid_guest_count")) return reply(400, { error: "invalid_guest_count" });
      if (dbMessage.includes("invalid_rsvp")) return reply(400, { error: "invalid_rsvp" });
      return reply(502, { error: "rsvp_service_unavailable" });
    } catch {
      return reply(502, { error: "rsvp_service_unavailable" });
    }
  },
};
