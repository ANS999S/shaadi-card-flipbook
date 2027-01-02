# Secure RSVP architecture (implementation scaffold)

## Current status

The feature branch now contains the multi-event editor, a Supabase-authenticated host portal (`host.html`), a private no-login guest page (`guest.html`), host invitation issue/revoke functions, an invitation lookup endpoint, the RSVP submission endpoint, two database migrations and request-level tests.

**Online RSVP is not live yet.** The public website remains the GitHub Pages release. The new host and guest workflow is available in the `feat/rsvp-launch-readiness` branch but requires a Vercel project, Supabase project, both migrations, environment variables and end-to-end authorization tests before public use.

## Proposed request path

1. A host creates an account and signs in through Supabase Auth in `host.html`.
2. The host creates a wedding workspace and up to eight event rows. Supabase RLS ties these records to `auth.uid()`.
3. The host selects which events a guest link includes. `POST /api/invitations` verifies the host bearer token, creates a 32-byte random opaque token and calls the owner-checked RPC. Only its SHA-256 hash is saved in `public.invitation_links.token_hash`.
4. `guest.html` reads the token from the URL fragment and posts it to `POST /api/invitation`. The server hashes it and returns only the wedding name and allowed event details.
5. The guest submits name, party size and a yes/no/maybe answer per event to `POST /api/rsvp`.
6. The RSVP endpoint checks the exact `APP_ORIGIN`, validates the payload, hashes the token, HMAC-hashes the IP and calls the database RPC. The database verifies token expiry/revocation and event membership, applies its hourly limit and inserts the RSVP.
7. `host.html` reads RSVP rows only through authenticated Supabase access. RLS and table grants must prevent a host from reading another host's guest responses.

The database migration uses Row Level Security, least-privilege grants and a server-only RPC. The public browser must never receive the Supabase secret key. Supabase explicitly documents that secret keys bypass RLS and must remain in trusted backend code. See [Supabase API key guidance](https://supabase.com/docs/guides/getting-started/api-keys) and [RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Required Vercel environment variables

Set all variables for the intended Vercel environment (Preview and Production as needed), then redeploy:

- `APP_ORIGIN`: the exact deployed origin, for example `https://your-project.vercel.app` (scheme and hostname only; no path).
- `SUPABASE_URL`: the Supabase project URL.
- `SUPABASE_PUBLISHABLE_KEY`: the new Supabase publishable key, used by the host browser and host API.
- `SUPABASE_SECRET_KEY`: a Supabase secret key used only by trusted server functions. Never add this to frontend code, GitHub files or a mobile app.
- `RSVP_RATE_LIMIT_SECRET`: a separate long random secret used to HMAC-hash IP addresses before rate-limit storage.

Vercel environment variables are configured outside source code and are read by server functions at runtime. See [Vercel environment variables](https://vercel.com/docs/environment-variables) and [Vercel Functions](https://vercel.com/docs/functions).

## Database setup

Apply both migrations in order to a new Supabase project: `supabase/migrations/20270102000100_wedding_events_rsvp.sql`, then `supabase/migrations/20270102000200_host_invitation_management.sql`. Review it in the SQL editor first. The migration creates host-owned wedding/event/link tables, private RSVP tables, owner-only RLS policies and the server-callable `submit_public_rsvp` function.

Invitation tokens should be generated on a trusted server using 32 random bytes (base64url encoding), and only the SHA-256 hash should be saved in the database. The database keeps the hashed token, not the original bearer token.

The RSVP endpoint accepts a maximum of eight event responses, a host-configured party size (1–20) and a note of at most 500 characters. Events retain the venue's IANA timezone; hosts enter local venue time and guests see the same local time even when they open the link abroad. The party-size cap is stored on the invitation link and enforced again inside the database RPC, not only in the guest browser. It limits each hashed IP to eight submissions per hour. This is a baseline abuse control, not a substitute for monitoring, a bot challenge and database-policy tests before a public launch.

## Vercel deployment

Vercel can import the GitHub repository and automatically deploy pushes. This project has a static web front end plus a root `api/` function; Vercel documents root `api/` files as serverless functions. Import `ANS999S/shaadi-card-flipbook` in Vercel, keep the project root at the repository root, and configure all five environment variables before enabling the RSVP UI.

The GitHub Pages website and Vercel deployment are separate hosts. The current public canonical URL still points to GitHub Pages. Before switching production to Vercel, confirm its deployment URL, update the canonical/social metadata and sitemap, and test the Vercel function on a Preview deployment first.

## Still required before public RSVP launch

- Supabase project creation and migration execution.
- Vercel project import and secret environment configuration.
- Configure host authentication providers and email-confirmation settings.
- End-to-end test host invitation creation and revocation.
- End-to-end test guest invitation lookup, RSVP submission, party-size limit and confirmation.
- Host RSVP list/export view and deletion/retention controls.
- Supabase RLS allow/deny tests in a real test project.
- Rate-limit, abuse and privacy review.

Until those steps are complete, do not advertise online RSVP collection as available.
