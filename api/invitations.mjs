import { createHash, randomBytes } from "node:crypto";

const HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};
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
function getBearer(request) {
  const match = /^Bearer\s+([^\s]+)$/i.exec(request.headers.get("authorization") || "");
  return match?.[1] || "";
}
function validEventIds(value) {
  return Array.isArray(value)
    && value.length >= 1
    && value.length <= 8
    && value.every((id) => typeof id === "string" && UUID_RE.test(id))
    && new Set(value.map((id) => id.toLowerCase())).size === value.length;
}
async function readJson(request) {
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return { error: "json_required" };
  }
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > 10_000) return { error: "request_too_large" };
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value) ? { value } : { error: "invalid_request" };
  } catch {
    return { error: "invalid_request" };
  }
}
async function verifyHost(accessToken, supabaseUrl, publishableKey) {
  const response = await fetch(new URL("/auth/v1/user", supabaseUrl), {
    method: "GET",
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${accessToken}`,
    },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return false;
  const user = await response.json().catch(() => null);
  return Boolean(user && typeof user.id === "string" && UUID_RE.test(user.id));
}
async function callUserRpc(name, payload, supabaseUrl, publishableKey, accessToken) {
  return fetch(new URL(`/rest/v1/rpc/${name}`, supabaseUrl), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: publishableKey,
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8_000),
  });
}

export default {
  async fetch(request) {
    if (request.method !== "POST" && request.method !== "DELETE") {
      return reply(405, { error: "method_not_allowed" });
    }
    const origin = expectedOrigin();
    if (!origin || request.headers.get("origin") !== origin) {
      return reply(403, { error: "origin_not_allowed" });
    }

    const supabaseRaw = process.env.SUPABASE_URL;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    let supabaseUrl;
    try {
      supabaseUrl = new URL(supabaseRaw || "");
      if (supabaseUrl.protocol !== "https:" || !publishableKey) throw new Error("invalid_config");
    } catch {
      return reply(503, { error: "host_portal_not_configured" });
    }

    const accessToken = getBearer(request);
    if (!accessToken || accessToken.length > 8_192) return reply(401, { error: "sign_in_required" });

    const parsed = await readJson(request);
    if (parsed.error) {
      const status = parsed.error === "json_required" ? 415 : parsed.error === "request_too_large" ? 413 : 400;
      return reply(status, { error: parsed.error });
    }

    try {
      const authenticated = await verifyHost(accessToken, supabaseUrl, publishableKey);
      if (!authenticated) return reply(401, { error: "sign_in_required" });

      if (request.method === "POST") {
        const { weddingId, eventIds, expiresAt = null } = parsed.value;
        const maxPartySize = parsed.value.maxPartySize ?? 1;
        if (typeof weddingId !== "string" || !UUID_RE.test(weddingId) || !validEventIds(eventIds)
          || !Number.isInteger(maxPartySize) || maxPartySize < 1 || maxPartySize > 20) {
          return reply(400, { error: "invalid_invitation_request" });
        }
        let expiry = null;
        if (expiresAt !== null && expiresAt !== "") {
          const parsedExpiry = new Date(expiresAt);
          if (!Number.isFinite(parsedExpiry.getTime()) || parsedExpiry.getTime() <= Date.now()) {
            return reply(400, { error: "invalid_expiry" });
          }
          expiry = parsedExpiry.toISOString();
        }

        const token = randomBytes(32).toString("base64url");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        const response = await callUserRpc(
          "create_invitation_link",
          {
            p_wedding_id: weddingId,
            p_token_hash: tokenHash,
            p_event_ids: eventIds,
            p_expires_at: expiry,
            p_max_party_size: maxPartySize,
          },
          supabaseUrl,
          publishableKey,
          accessToken,
        );
        if (!response.ok) return reply(response.status === 401 ? 401 : 400, { error: "invitation_could_not_be_created" });
        const guestUrl = new URL(`/guest.html#rsvp=${token}`, origin).toString();
        return reply(201, { ok: true, guestUrl });
      }

      const { invitationId } = parsed.value;
      if (typeof invitationId !== "string" || !UUID_RE.test(invitationId)) {
        return reply(400, { error: "invalid_invitation_request" });
      }
      const response = await callUserRpc(
        "revoke_invitation_link",
        { p_link_id: invitationId },
        supabaseUrl,
        publishableKey,
        accessToken,
      );
      if (!response.ok) return reply(response.status === 401 ? 401 : 400, { error: "invitation_could_not_be_revoked" });
      const result = await response.json().catch(() => null);
      if (!result?.ok) return reply(404, { error: "invitation_not_found" });
      return reply(200, { ok: true });
    } catch {
      return reply(502, { error: "invitation_service_unavailable" });
    }
  },
};
