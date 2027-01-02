# Product benchmark and differentiation

Research snapshot: **2 January 2027**. Product feature claims below are based on the companies' public product pages and can change.

## What established products do well

| Platform | Strong public-facing capabilities | Lesson for Shaadi Card Studio |
| --- | --- | --- |
| [Greenvelope](https://www.greenvelope.com/wedding-invitations) | Designer invitations, animated envelope presentation, guest delivery, RSVP tracking, reminders, meal choices, plus-ones and guest exports. Guests can reply without creating an account. | The guest journey must be as polished and low-friction as the invitation artwork. |
| [Joy](https://withjoy.com/online-rsvp/) | Multi-event RSVP, guest grouping, private events, custom questions, reminders and a connected guest list. | Event-by-event attendance and guest-specific visibility are important, not optional extras for larger weddings. |
| [Paperless Post](https://www.paperlesspost.com/wedding) | Designer-led invitation styles, delivery/open/RSVP tracking, guest surveys and tags, shareable event pages and reminders. | Strong design presentation and practical guest-management tools need to work together. |
| [Minted](https://www.minted.com/lp/wedding-websites) | Matching printed stationery and wedding website, coordinated designs, privacy controls, digital RSVP and QR-code support. | Digital and printed materials should feel like one coherent invitation suite. |

Reference pages:
- Greenvelope: [wedding invitations](https://www.greenvelope.com/wedding-invitations), [FAQ and RSVP workflow](https://www.greenvelope.com/faq), [2026 platform comparison](https://www.greenvelope.com/resources/best-digital-wedding-invitation-platforms).
- Joy: [multi-event RSVP](https://withjoy.com/online-rsvp/), [guest list](https://withjoy.com/guest-list/), [wedding invitations](https://withjoy.com/wedding-invitations/).
- Paperless Post: [wedding invitations](https://www.paperlesspost.com/wedding), [wedding invitation details](https://www.paperlesspost.com/cards/group/wedding-invitations).
- Minted: [wedding websites](https://www.minted.com/lp/wedding-websites), [print and RSVP card guidance](https://www.minted.com/lp/wedding-invitations).

## Shaadi Card Studio's defensible product direction

Do not try to win by copying every feature at once. The strongest product story is a **digital invitation that can become a real keepsake**:

1. **Design once, use everywhere.** The same names, event schedule, colour system and artwork should power the digital invitation, guest page, QR insert and print sheets.
2. **Mobile-first creation.** Keep editing clear on smaller Android screens, with no account required for basic card creation and local saving as the default.
3. **Regional-language support.** Continue English, Hindi and Bengali, then add carefully tested scripts and right-to-left layouts rather than machine-translated text that may render incorrectly.
4. **Multi-event guest experience.** Guests should see only the events they are invited to, and hosts should understand attendance event by event. Preserve each venue's IANA timezone so an invitation created abroad still shows the wedding's local time.
5. **Physical keepsake output.** Provide accurate print dimensions, safe margins, bleed/crop guidance, fold lines, paper recommendations and test-print warnings. A paper sleeve must never be marketed as a rigid manufactured box.
6. **Privacy by default.** Do not put guest lists, RSVP records or secret API keys in public URLs or browser storage. Give hosts a way to export and eventually delete their data.

## Build order

### P0 — trustworthy hosted RSVP foundation
- Deploy a Vercel Preview version connected to the repository.
- Create a Supabase project and apply the reviewed migration.
- Add host authentication, wedding/event management and invitation-link issue/revoke actions.
- Add a guest-facing RSVP page that works without a guest account.
- Add an owner-only RSVP dashboard with event totals and CSV export.
- Test access boundaries: one host must never read another host's guest responses.
- Keep the existing GitHub Pages invitation creator available until the Vercel Preview has passed end-to-end testing.

### P1 — useful wedding operations
- Family/household guest groups and allowed plus-ones.
- Private event visibility and per-event response deadlines.
- Custom questions (meal choice, dietary needs, transport, song request).
- RSVP reminders and delivery status, using a properly configured email provider.
- QR-code RSVP insert for the physical card.
- CSV import and export; carefully scoped co-host access.

### P2 — premium physical and creative tools
- Print presets for common card sizes and regional print shops.
- Bleed, crop marks, duplex instructions and paper stock presets.
- Matching invitation, schedule, details, RSVP insert and thank-you suite.
- Optional template marketplace and designer attribution/licensing.
- Shared editing and brand/theme kits for invitation designers.

## What “top level” should mean

A top ranking cannot be promised or engineered by a single feature. Use measurable product quality instead:
- A new user can make and export a card on a phone without help.
- A guest can open an invitation and RSVP in a few clear steps.
- Hosts can trust the guest counts and export them accurately.
- Print outputs match their stated dimensions and pass a physical test print.
- No cross-account RSVP data leaks in security tests.
- The app remains fast, accessible and understandable on low-cost phones.

Revisit these measures after each release. Do not market RSVP as live until the database, hosting, guest form, host dashboard and production security checks are all complete.
