# Product benchmark and differentiation

Research snapshot: **2 January 2027**. Product feature claims below are based on the companies' public product pages and can change.

## What established products do well

| Platform | Strong public-facing capabilities | Lesson for Shaadi Card Studio |
| --- | --- | --- |
| [Greetings Island](https://www.greetingsisland.com/wedding-invitations) | Floral and other editable templates, PDF/image download, home printing and print orders, shareable links/QR codes, event pages and RSVP tracking. Its template pages describe free designs with a watermark and premium watermark-free export options. | Floral visual quality, a clean message area, editing and print controls must feel like one connected workflow. |
| [Greenvelope](https://www.greenvelope.com/wedding-invitations) | Designer invitations, animated envelope presentation, guest delivery, RSVP tracking, reminders, meal choices and guest exports. Guests can reply without creating an account. Paid accounts can download cards to print themselves; Greenvelope does not print or mail them. | The guest journey and first-open envelope experience should be as polished as the card artwork. |
| [Joy](https://withjoy.com/online-rsvp/) | Multi-event RSVP, guest grouping, private events, custom questions, reminders and a connected guest list. | Event-by-event attendance and guest-specific visibility are important, not optional extras for larger weddings. |
| [Paperless Post](https://www.paperlesspost.com/wedding) | Designer-led invitation styles, delivery/open/RSVP tracking, guest surveys and tags, shareable event pages and reminders. Some designs can also be ordered in print through partners. | Strong design presentation and practical guest-management tools need to work together. |
| [Minted](https://www.minted.com/lp/wedding-websites) | Coordinated printed stationery and wedding websites, premium paper options, RSVP accessories, multi-event cards and QR-code support. | A digital design should coordinate with the printed invitation suite, not feel like a separate product. |

Reference pages:
- Greetings Island: [Garden Flowers](https://www.greetingsisland.com/preview/invitations/garden-flowers/203-8695), [Muted Floral](https://www.greetingsisland.com/preview/invitations/muted-floral/203-6785), [In Bloom](https://www.greetingsisland.com/preview/invitations/in-bloom/203-12821).
- Greenvelope: [wedding invitations](https://www.greenvelope.com/wedding-invitations), [printed-card download guidance](https://support.greenvelope.com/hc/en-us/articles/360022464393-Does-Greenvelope-Offer-Printed-Cards), [FAQ and RSVP workflow](https://www.greenvelope.com/faq).
- Joy: [multi-event RSVP](https://withjoy.com/online-rsvp/), [guest list](https://withjoy.com/guest-list/), [wedding invitations](https://withjoy.com/wedding-invitations/).
- Paperless Post: [wedding invitations](https://www.paperlesspost.com/wedding), [wedding invitation details](https://www.paperlesspost.com/cards/group/wedding-invitations).
- Minted: [wedding websites](https://www.minted.com/lp/wedding-websites), [printed invitation example and matching accessories](https://www.minted.com/product/grand-wedding-invitations/MIN-QGJ-INV/).

## Shaadi Card Studio's defensible product direction

Do not claim that print export alone puts us ahead: Greetings Island and Greenvelope already support printing a downloaded design, and other providers sell printed stationery. Our stronger product story should be **30 original floral templates + wedding-localized editing + a coherent digital/physical keepsake suite**:

1. **Design once, use everywhere.** The same names, event schedule, colour system and artwork should power the digital invitation, guest page, QR insert and print sheets.
2. **Mobile-first creation.** Keep editing clear on smaller Android screens, with no account required for basic card creation and local saving as the default.
3. **Regional-language support.** Continue English, Hindi and Bengali, then add carefully tested scripts and right-to-left layouts rather than machine-translated text that may render incorrectly.
4. **Multi-event guest experience.** Guests should see only the events they are invited to, and hosts should understand attendance event by event. Preserve each venue's IANA timezone so an invitation created abroad still shows the wedding's local time.
5. **Physical keepsake output.** Go beyond a single downloaded card with a coordinated cover, event schedule, RSVP insert, closing page and foldable paper sleeve. Provide accurate print dimensions, safe margins, bleed/crop guidance, fold lines, paper recommendations and test-print warnings. A paper sleeve must never be marketed as a rigid manufactured box.
6. **Privacy by default.** Do not put guest lists, RSVP records or secret API keys in public URLs or browser storage. Give hosts a way to export and eventually delete their data.

## Build order

### P0 — trustworthy hosted RSVP foundation
- Deploy a Vercel Preview version connected to the repository.
- Complete a visual review of all 30 floral templates on small Android screens and compare the gallery thumbnail with PNG/print output.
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
