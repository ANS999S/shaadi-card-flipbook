# Vercel and Supabase launch checklist

This guide is for the current static Shaadi Card Studio repository plus its Vercel RSVP function scaffold.

## Current release boundary

- GitHub Pages remains the existing public website.
- The `api/rsvp.mjs` endpoint is not active on GitHub Pages.
- The current endpoint accepts RSVP submissions only after Vercel and Supabase are configured.
- Host and guest UI files now exist on `feat/rsvp-launch-readiness`, but the hosted workflow is not live or end-to-end verified.
- Do not publish a live RSVP link or describe online RSVP as available until the full workflow is tested.

## 1. Import the GitHub repository into Vercel

1. Open [Vercel New Project](https://vercel.com/new) and sign in to the Vercel account that should own this project.
2. Choose **Import Git Repository** and select `ANS999S/shaadi-card-flipbook`.
3. Keep the **Root Directory** as the repository root.
4. Use the **Other** framework preset if Vercel asks for one. The web app is static HTML/CSS/JavaScript with a root `api/` directory.
5. Do not add a build command or output directory unless Vercel's current import screen requires one; inspect the deployment output and ensure the `api/rsvp.mjs` function is detected.
6. For the first setup, use a Preview deployment where possible. Do not switch the canonical production website away from GitHub Pages yet.

Vercel's Git integration can make a Preview deployment for branch pushes and deploy the configured production branch separately. See [Vercel Git deployments](https://vercel.com/docs/git).

## 2. Create and configure Supabase

1. Create a new Supabase project for Shaadi Card Studio.
2. Open the SQL Editor and review both migrations.
3. Apply `20270102000100_wedding_events_rsvp.sql` first, then `20270102000200_host_invitation_management.sql`.
4. Confirm the tables, owner-only Row Level Security policies and host RPC functions exist.
5. Keep the Supabase secret key only in Vercel server-side environment settings. Never put it in `index.html`, a browser script, GitHub source, or the Android APK.

Use Supabase's current **publishable** and **secret** key types. Its current documentation says the legacy `anon` and `service_role` keys are being deprecated in early 2027. A secret key bypasses Row Level Security, so it belongs only in trusted backend code. See [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys) and [securing data](https://supabase.com/docs/guides/database/secure-data).

## 3. Configure Supabase Auth URLs

In Supabase: Authentication → URL Configuration.

- Set the Site URL to the exact Vercel Preview origin while testing (for example `https://your-preview.vercel.app`).
- Add the exact host portal URL (for example `https://your-preview.vercel.app/host.html`) to the allowed Redirect URLs.
- When a production domain is chosen, add its host portal URL and update the Site URL accordingly.
- Use HTTPS only. Do not use wildcard redirects broader than the application needs.
- Confirm the email-confirmation link returns to the host portal and the Supabase session is detected after redirect.

This matters because the host account uses email/password Supabase Auth and the portal detects the session in the redirect URL.

## 4. Add Vercel environment variables

In Vercel: Project → Settings → Environment Variables. Add these for the Preview environment first:

| Variable | Value |
| --- | --- |
| `APP_ORIGIN` | Exact Preview origin including `https://`, with no path or trailing slash. |
| `SUPABASE_URL` | Project URL from the Supabase project. |
| `SUPABASE_PUBLISHABLE_KEY` | New Supabase publishable key. It is intentionally exposed to the host browser. |
| `SUPABASE_SECRET_KEY` | The new Supabase secret key. Server-only. |
| `RSVP_RATE_LIMIT_SECRET` | A separate high-entropy random secret. Do not reuse the Supabase key. |

After adding or changing variables, redeploy so the function receives the new values. Use the exact deployed Preview origin for `APP_ORIGIN`; the endpoint deliberately rejects a different or missing Origin.

Do not paste any secret into chat, GitHub issues, source files or screenshots. Do not share the secret key with the guest-facing browser.

## 5. Validate before turning on public RSVPs

- Run `npm test` locally or in CI.
- Confirm a non-POST request is rejected.
- Confirm a missing or unexpected Origin is rejected.
- Confirm invalid and oversized JSON is rejected.
- Confirm the function sends only the token hash and HMAC IP hash to Supabase.
- Confirm invalid, revoked and expired invitation links cannot submit.
- Confirm the database rejects event IDs outside the invitation's allowed event set.
- Confirm one host cannot read another host's RSVPs.
- Confirm rate limits and data-retention controls work.
- Test host sign-up/sign-in, wedding creation, event creation, link creation and revocation with synthetic data.
- Test an event created from a different host timezone and confirm the guest page still shows the venue's local time and timezone abbreviation.
- Test guest lookup and RSVP submission without a guest account, including a party size above the invitation's configured cap.
- Test owner-only dashboard and CSV export with synthetic data.
- Confirm revoked/expired links stop both detail lookup and RSVP submission.

The request-level tests in `tests/rsvp-api.test.mjs` exercise the Vercel handler without requiring a live Supabase project. They do not replace end-to-end testing against a disposable Supabase test project.

## 6. Production cutover (later)

Only after host sign-in, guest form, token controls, owner-only exports and end-to-end checks all pass:
1. Set Production environment variables.
2. Deploy the production branch.
3. Test the final production domain and update `APP_ORIGIN` to that exact origin.
4. Update canonical URL, social preview metadata, sitemap and service-worker cache as needed.
5. Decide whether to retain GitHub Pages as a fallback or redirect users to the Vercel domain.

Vercel and GitHub Pages are separate deployments. A successful GitHub Pages deployment does not mean the Vercel API is deployed.
