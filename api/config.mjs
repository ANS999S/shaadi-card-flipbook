const HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

function reply(status, body) {
  return new Response(JSON.stringify(body), { status, headers: HEADERS });
}

export default {
  async fetch(request) {
    if (request.method !== "GET") return reply(405, { error: "method_not_allowed" });

    const rawUrl = process.env.SUPABASE_URL;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    let supabaseUrl;
    try {
      supabaseUrl = new URL(rawUrl || "");
      if (supabaseUrl.protocol !== "https:" || !publishableKey || publishableKey.length > 300) {
        throw new Error("invalid_config");
      }
    } catch {
      return reply(503, { error: "host_portal_not_configured" });
    }

    // Publishable keys are intended for public clients. No secret key is returned here.
    return reply(200, {
      supabaseUrl: supabaseUrl.origin,
      publishableKey,
    });
  },
};
