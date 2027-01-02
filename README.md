# Shaadi Card Studio

A responsive, installable wedding invitation designer built as a lightweight web app.

## Current web release

Public website: https://ans999s.github.io/shaadi-card-flipbook/

- 30 editable invitation designs in the first collection.
- Search and category filters: Royal, Floral, Modern, Classic, Traditional and Minimal.
- Live editor for Groom/Husband name, Bride/Wife name, message and up to eight separate wedding events, each with its own date, time, venue, address and note.
- Invitation-card wording in English, Hindi and Bengali, including localized date and time labels.
- Private couple-photo upload with in-browser compression, circular portrait crop, zoom and position controls.
- Ten selectable colour themes that can be applied to any invitation design.
- Save and reopen cards in a device-local collection.
- Mark favourite designs and browse them in a dedicated Favourites shelf.
- Export and import a portable JSON backup of saved cards, favourites, selected themes and compressed couple photos; imports merge with the current device collection.
- Keyboard-visible focus states and reduced-motion support for more accessible use.
- Export a 1600 × 2240 PNG, share the image where the browser supports file sharing, create a guest-view link, download an .ics calendar containing all dated events, open an event venue in Maps, or print/save as PDF.
- Preview and print a four-layer keepsake set: foldable outer sleeve, front cover, event schedule and closing page. The sleeve is a paper wrap, not a rigid manufactured box.
- Guest-view links encode names and event details in the URL fragment and do not include photos. Anyone with the link can view those details.
- PWA installation support and an offline app shell after the first successful load.
- The current GitHub Pages web release still saves invitations locally in the browser and does not collect online RSVPs.
- A Vercel RSVP API and Supabase multi-event/RLS migration are now in the repository as an implementation scaffold. They are not live until a Vercel project, Supabase database and server-side environment variables are configured.

## Main files

- `api/rsvp.mjs` — Vercel server-side RSVP submission endpoint (requires environment configuration).
- `supabase/migrations/` — host-owned wedding/event tables, private RSVP storage and row-level security policies.
- `docs/print-and-box-set.md` — print setup and sleeve assembly guide.
- `docs/rsvp-architecture.md` — RSVP security and deployment setup.

- `index.html` — app interface, template catalogue, live SVG renderer and editor logic.
- `sw.js` — service worker and offline cache.
- `manifest.webmanifest` — installable app metadata.
- `icon.svg` — app icon.

## Important release notes

- The web/PWA app is the current upgraded version.
- The Android WebView source at `android/app/src/main/assets/index.html` has not yet been synchronized with this release. Sync it only after the web version has been checked on mobile.
- Android APK build and app-store publishing are separate later steps. No Play Store upload is part of this release.
- The previous three-page flipbook is preserved on branch `backup/before-template-gallery-2027-01-02`.

## Product direction

Shaadi Card Studio is being developed around three practical strengths: simple mobile-first editing, privacy-first local saving, and wedding invitations that can be shared or printed without requiring an account.

### Next product milestones

1. **More personal design control:** optional photo uploads, font and colour controls, and portrait, square, and story-sized exports.
2. **More inclusive invitations:** clear, optional wording styles and regional-language support, with proper script shaping and right-to-left layout where needed.
3. **A complete guest experience:** optional shareable event pages, RSVP collection, and event details. These require a carefully designed hosted service; they are not part of the current offline-only release.
4. **Quality and discoverability:** test on small Android screens, keyboard and screen-reader access, export reliability, page speed, and useful search/share previews.

The current release does not collect online RSVPs or manage guest lists; those features require a secure backend and are planned separately.

The goal is not to promise a search or app-store ranking. It is to earn repeat use through reliable exports, inclusive templates, fast mobile editing, clear privacy choices, and a genuinely useful guest experience.

## Local data and privacy

Saved invitations, favourites, colour choices and compressed couple photos are kept in the current browser on the current device. Photo processing happens in the browser; this release does not upload those photos to a server. Clearing browser site data can remove saved content, so use Export backup to keep a portable JSON copy and download important invitations as PNG files. The browser's storage limit still applies.
