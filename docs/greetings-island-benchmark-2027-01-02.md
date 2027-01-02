# Greetings Island benchmark and product direction

**Research snapshot:** 2 January 2027  
**Scope:** Wedding invitation creation, sharing, guest response management and Indian/South Asian multi-function wedding workflows.  
**Method:** Public product pages and app-store listings. Company feature claims and self-reported figures are identified as such; this is a feature benchmark, not an audited market-share report.

## Executive finding

Do not rebuild Shaadi Card Studio from scratch. The current repository already contains a mobile-first invitation editor, 30 original floral designs, couple-photo editing, 10 colour themes, English/Hindi/Bengali wording, local saving, PNG/PDF export, event links and a printable keepsake set. The product already has a meaningful creative foundation.

The strongest opportunity is to make the whole wedding invitation journey feel like one coherent product:

**Create a beautiful card → build a multi-event wedding page → invite the right people to each event → collect event-level RSVPs → share updates through one stable WhatsApp link → export a reliable print suite.**

Greetings Island is a strong direct benchmark for a broad invitation maker. It should not be treated as the only competitor: Canva is stronger as a general design canvas; Paperless Post and Greenvelope have sophisticated guest delivery/RSVP workflows; Zola connects invitations to a wider wedding-planning ecosystem; and Indian wedding services compete on WhatsApp, multiple functions, local languages and family guest management.

## 1. Competitor feature matrix

| Product | Main strength | Invitation design | Guest / RSVP workflow | Wedding-specific advantages | Product lesson |
| --- | --- | --- | --- | --- | --- |
| [Greetings Island](https://www.greetingsisland.com/invitations/wedding) | Direct invitation-maker competitor | Large catalogue; wedding themes; editable text, colours, fonts and photos; download/print/share | Online RSVP page, guest limits, response tracking, notifications, guest list and photo album | Wedding, engagement, shower and save-the-date categories; portrait, landscape and square formats | Match the simple create-and-share journey; connect the editor with RSVP and guest management instead of treating them as separate tools. |
| [Canva](https://www.canva.com/create/wedding-invitations/) | General-purpose design platform | Drag-and-drop editor, templates, stock photos/graphics, AI tools, collaboration and print | The wedding-invite workflow presented on its page focuses on design, export and sharing rather than a native wedding guest/RSVP system | Very flexible visual design and print choices | Make editing approachable, but keep wedding-specific fields and exports much simpler than a general design suite. |
| [Paperless Post](https://www.paperlesspost.com/wedding) | Premium digital invitation delivery | Designer invitation styles, custom illustrations, envelope presentation, uploaded artwork | Delivery/open/RSVP tracking, guest surveys, tags, guest-list management and event pages | Can link to a wedding website with schedule, registry and accommodation information | A guest's first-open experience should feel as polished as the card itself. |
| [Greenvelope](https://www.greenvelope.com/wedding-invitations) | Digital invitations plus advanced RSVP | Designer templates and uploaded custom artwork | Live RSVP dashboard, meal choices, custom questions, reminders, CSV/Excel export; guests do not need an account to RSVP | Strong guest tracking and print-your-own download support | Reduce guest friction; provide dependable reminders and structured exports. |
| [Zola](https://www.zola.com/) | End-to-end wedding planning | Customizable invitations and paper stationery | Guest contact collection, RSVPs, plus-ones, meal selections, messaging and seating charts | Wedding website, registry, vendors, budget and seating plan | The guest list becomes more valuable when it connects to other wedding tasks. |
| [WishWoven](https://www.wishwoven.com/) | Multilingual digital Indian wedding invitations | 150 designs advertised; regional card styles | One shareable invite link with guest replies | 14 languages advertised; WhatsApp sharing; card/PDF options | Local-language presentation and a low-friction share link are core requirements, not secondary settings. |
| [eNyota](https://www.enyota.in/wedding-invitations) | WhatsApp-first Indian wedding invitation pages | Handcrafted Indian wedding templates | RSVP and guest dashboard; CSV export | Multiple functions, personalized greetings and photo/wish collection | Personalize the guest-facing invitation and keep the host's guest data exportable. |
| [MilanInvite](https://www.milaninvite.com/) | Indian wedding operations | Tradition-specific invitation designs; scan/type flow advertised | RSVP per function, guest grouping, meal and plus-one tracking | Multiple functions, bilingual cards, family-oriented dashboard and shagun/registry links | Model the wedding as a set of functions with different invite permissions, not as one event with a single RSVP. |
| [eInvits](https://einvits.com/occasions) | Digital invitations with local language and event details | 500+ designs advertised | RSVP form and real-time dashboard advertised | Multiple sub-events, regional wording and updateable links | Keep the same guest link valid when the host corrects event details. |

### Important evidence distinctions

- Greetings Island's wedding catalogue page currently shows **899 wedding invitation designs** and event-page templates. Its broader invitation maker page advertises thousands of designs across many occasions. Those are different catalogue scopes and should not be conflated.
- Greetings Island's RSVP page advertises **700k+ events created** and **12M+ guests invited**. These are figures presented by the provider, not independently audited usage statistics.
- The Google Play US listing for Greetings Island's app currently shows a **4.8-star rating, 10M+ downloads and roughly 190K reviews/ratings**. At the time checked, it also displayed **#1 top-grossing in the Events category**. This is a store/category/region snapshot, not evidence that it is the world's number-one wedding invitation app.
- App-store counts and rankings change frequently. Recheck before using them in public marketing.

## 2. Where Shaadi Card Studio already stands

Based on the repository's current README and product documents:

| Capability | Current repository status |
| --- | --- |
| Original template library | 30 editable floral designs with original botanical SVG artwork |
| Search and categories | Royal, Floral, Modern, Classic, Traditional and Minimal |
| Editor | Couple names, message and up to eight wedding events with date, time, venue, address and note |
| Languages | English, Hindi and Bengali wording; further script shaping and RTL support still need careful testing |
| Couple photos | Local upload, compression, circular crop, zoom and position controls |
| Visual customization | 10 colour themes |
| Save / favourites | Saved cards and favourites stored in the current browser |
| Export | 1600 × 2240 PNG, browser-supported file share, print/save as PDF, .ics calendar |
| Keepsake suite | Foldable outer sleeve, cover, schedule and closing page |
| Offline use | Installable PWA and offline app shell |
| Hosted RSVP | Host portal, guest page, server endpoints and Supabase migrations exist on a feature branch; not live on the public GitHub Pages release |
| Android | Native Android WebView project exists; its bundled HTML must be synced and verified against the current web release before publishing |

This means the biggest product gap is not simply “more templates”. It is the trusted, tested, production-ready link between invitation creation and a secure guest/host workflow.

## 3. Recommended product position

Position Shaadi Card Studio as:

> **A mobile-first wedding invitation studio for beautiful cards, every wedding function and every guest — with simple editing, regional-language support, WhatsApp-ready sharing and print-quality keepsakes.**

Do not claim “better than every competitor” or promise an app-store ranking. Compete on a small number of demonstrable advantages:

1. **One design system across every output.** Names, event data, colours and artwork should stay consistent across the digital invitation, guest page, WhatsApp preview, QR insert and print suite.
2. **Wedding-function-aware invitations.** Support Mehendi, Haldi, Sangeet, ceremony, reception and custom events with separate dates, venues, dress codes and guest visibility.
3. **Guest-level privacy.** Hosts can decide which guest or household sees which functions. Guests should never see other guests' phone numbers or RSVP records.
4. **Fast, readable editing on Android.** Editing names, moving photos, changing fonts and reviewing a print preview should work on a small phone without precision gestures.
5. **Regional-language quality.** Keep English, Hindi and Bengali stable; add scripts only with font fallback, shaping, line-wrap, print and Android-device tests. Allow optional bilingual output.
6. **One stable link.** Correct a date or venue without invalidating the QR code or previously shared WhatsApp link.
7. **Privacy-first creation.** Basic card creation should work without account registration. Require host sign-in only for hosted guest data, and make export/deletion understandable.
8. **Honest pricing.** Keep a genuinely useful free workflow, disclose paid-only features before users invest time, and never enable a subscription or external paid service without the owner's approval.

## 4. Prioritized build roadmap

### P0 — Make the current core exceptional

- Audit the 30 template thumbnails against the live card renderer and exported PNG/PDF.
- Test editor touch targets, text overflow, photo crop and save/reopen on small Android screens.
- Add clear font controls and a safe-area/print-preview mode without compromising the current editor.
- Provide ready-to-use WhatsApp share text and a reliable, rich link preview.
- Check data export/import and local-storage recovery messaging.

### P1 — Finish the hosted RSVP product safely

The `feat/rsvp-launch-readiness` branch is an implementation scaffold, not a production launch.

Before enabling public RSVP:
- Review and apply the Supabase migrations in a dedicated test project.
- Configure Vercel Preview and secret environment variables outside the repository.
- Verify host authentication, invitation issue/revoke, guest lookup and RSVP submission end to end.
- Prove with automated allow/deny tests that one host cannot read another host's weddings or guest responses.
- Validate token expiry/revocation, party-size limits, rate limits, event membership and timezone display.
- Complete the host dashboard, CSV export, retention/deletion controls and privacy text.
- Keep RSVP disabled on the public GitHub Pages release until these gates pass.

### P2 — Win on Indian wedding workflows

- Guest groups by family, side, household and city.
- Per-function guest access and RSVP; household plus-ones and children.
- CSV import/export, meal choices, dietary notes, transport and accommodation questions.
- QR RSVP card insert and a stable WhatsApp-ready guest link.
- Optional guest photo album and wishes after the privacy and moderation model is designed.
- Optional event reminders with explicit opt-in and a compliant delivery provider.

### P3 — Premium design and print suite

- More original, licensed design families beyond floral.
- Matching save-the-date, invitation, schedule, RSVP insert, details card and thank-you card.
- Print presets with exact dimensions, bleed, safe margins, crop marks, duplex alignment and printer test sheets.
- Portrait, landscape, square and social-story export sizes.
- Co-hosts and shared editing after the privacy/permission model is tested.

## 5. Figma design brief

Figma should explore three clearly distinct directions before detailed screen production:

- **Direction A — Royal Editorial:** deep ink, warm ivory, antique-gold accents, high-contrast serif typography, formal card presentation.
- **Direction B — Modern Botanical:** calm cream/green palette, original floral line art, restrained serif/sans typography, approachable everyday editor.
- **Direction C — Vibrant Celebration:** saturated jewel tones, bold type hierarchy, culturally flexible motifs, more expressive event cards.

All three must preserve the same usability requirements:
- Mobile-first gallery with search and filters.
- Large, legible invitation preview with clearly editable bride/groom placement.
- Editor controls that do not cover the card preview.
- Separate event list with add/reorder/edit actions.
- Preview, save, share, PNG/PDF and print actions.
- Clear distinction between local-only card saving and hosted guest/RSVP data.

Choose a direction before building the full screen set. The Figma workspace currently reports a **View** seat for this account, so editable file creation may require an Editor seat or a different writable team plan.

## 6. Success measures

Measure product quality instead of promising a ranking:

- First-time user can find a template, enter details and export without help.
- No bride/groom image or layout unexpectedly swaps sides during template changes.
- Every exported file matches its stated dimensions and passes a physical test print.
- Guest can open a shared invitation without installing an app or creating an account.
- RSVP totals match event-level guest responses and CSV exports.
- Automated security tests prove cross-host data isolation.
- Regional-language cards pass device rendering, accessibility and print checks.
- Paid services remain off until the owner explicitly approves them.

## 7. Sources

### Primary product sources
- Greetings Island invitation maker: https://www.greetingsisland.com/invitations
- Greetings Island wedding catalogue: https://www.greetingsisland.com/invitations/wedding
- Greetings Island online RSVP: https://www.greetingsisland.com/online-rsvp
- Greetings Island mobile app help: https://help.greetingsisland.com/hc/en-us/articles/41113629177618-Greetings-Island-mobile-app
- Google Play listing (US): https://play.google.com/store/apps/details?gl=us&id=com.greetingsisland.sam
- Canva wedding invitation maker: https://www.canva.com/create/wedding-invitations/
- Paperless Post weddings: https://www.paperlesspost.com/wedding
- Greenvelope FAQ: https://www.greenvelope.com/faq
- Zola: https://www.zola.com/
- WishWoven: https://www.wishwoven.com/
- eNyota: https://www.enyota.in/wedding-invitations
- MilanInvite: https://www.milaninvite.com/
- eInvits: https://einvits.com/occasions
- Shaadi Card Studio existing roadmap: https://github.com/ANS999S/shaadi-card-flipbook/blob/main/docs/product-benchmark-and-roadmap.md
- Shaadi Card Studio RSVP architecture: https://github.com/ANS999S/shaadi-card-flipbook/blob/main/docs/rsvp-architecture.md

### Research limitations
Public pages can overstate adoption or omit limitations. This benchmark does not verify each provider's feature availability in every country, paid tier, device or language. Test actual signup and guest flows before treating any feature or price as a like-for-like promise.
