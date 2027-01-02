# Secure RSVP architecture (implementation scaffold)

## Current status

The repository now contains the multi-event editor, a Vercel server-function endpoint for RSVP submission, a Supabase migration, request validation tests and Vercel response-header configuration.

**Online RSVP is not live yet.** The current public website is still the GitHub Pages release. The API requires a Vercel project, a Supabase project, the database migration and server-side environment variables. The host sign-in/dashboard, invitation-token issuing flow and guest RSVP form are separate UI work still to be completed.

## Proposed request path

1. A signed-in host owns a wedding and its event rows through Supabase Auth.
2. A host invitation link is created with a cryptographically random opaque token. Store only its SHA-256 hash in `public.invitation_links.token_hash`; show the raw token only in the share URL.
3. The guest submits name, guest count and a yes/no/maybe answer for each event to `POST /api/rsvp`.
4. The Vercel Node.js function validates payload size and fields, checks the exact `APP_ORIGIN`, hashes the raw invitation token, HMAC-hashes the forwarded IP and calls the database RPC.
5. The database checks token expiry/revocation, verifies that every selected event belongs to that invitation, applies an hourly IP-hash limit and inserts the RSVP plus event responses.
6. Only the wedding owner can read RSVP rows through authenticated Supabase access. Anonymous clients cannot select or directly insert RSVP rows.

The database migration uses Row Level Security, least-privilege grants and a server-only RPC. The public browser must never receive the Supabase secret key. Supabase explicitly documents that secret keys bypass RLS and must remain in trusted backend code. See [Supabase API key guidance](https://supabase.com/docs/guides/getting-started/api-keys) and [RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Required Vercel environment variables

Set all variables for the intended Vercel environment (Preview and Production as needed), then redeploy:

- `APP_ORIGIN`: the exact production origin, for example `https://your-project.vercel.app` (scheme and hostname only; no path).
- `SUPABASE_URL`: the Supabase project URL.
- `SUPABASE_SECRET_KEY`: a Supabase secret key. Never add this to frontend code, GitHub files or a mobile app.
- `RSVP_RATE_LIMIT_SECRET`: a separate long random secret used to HMAC-hash IP addresses before rate-limit storage.

Vercel environment variables are configured outside source code and are read by server functions at runtime. See [Vercel environment variables](https://vercel.com/docs/environment-variables) and [Vercel Functions](https://vercel.com/docs/functions).

## Database setup

Apply `supabase/migrations/20270102000100_wedding_events_rsvp.sql` to a new Supabase project. Review it in the SQL editor first. The migration creates host-owned wedding/event/link tables, private RSVP tables, owner-only RLS policies and the server-callable `submit_public_rsvp` function.

Invitation tokens should be generated on a trusted server using 32 random bytes (base64url encoding), and only the SHA-256 hash should be saved in the database. The database keeps the hashed token, not the original bearer token.

The RSVP endpoint accepts a maximum of eight event responses, guest count 1–20 and a note of at most 500 characters. It limits each hashed IP to eight submissions per hour. This is a baseline abuse control, not a substitute for monitoring, a bot challenge and database-policy tests before a public launch.

## Vercel deployment

Vercel can import the GitHub repository and automatically deploy pushes. This project has a static web front end plus a root `api/` function; Vercel documents root `api/` files as serverless functions. Import `ANS999S/shaadi-card-flipbook` in Vercel, keep the project root at the repository root, and configure the four environment variables before enabling the RSVP UI.

The GitHub Pages website and Vercel deployment are separate hosts. The current public canonical URL still points to GitHub Pages. Before switching production to Vercel, confirm its deployment URL, update the canonical/social metadata and sitemap, and test the Vercel function on a Preview deployment first.

## Still required before public RSVP launch

- Supabase project creation and migration execution.
- Vercel project import and secret environment configuration.
- Host authentication and owner dashboard.
- Secure invitation-token creation, rotation and revocation UI.
- Guest RSVP form and confirmation state.
- Host RSVP list/export view and deletion/retention controls.
- Supabase RLS allow/deny tests in a real test project.
- Rate-limit, abuse and privacy review.

Until those steps are complete, do not advertise online RSVP collection as available.
