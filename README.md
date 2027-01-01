# Shaadi Card Studio

A responsive, installable wedding invitation designer built as a lightweight web app.

## Current web release

- 30 editable invitation designs in the first collection.
- Search and category filters: Royal, Floral, Modern, Classic, Traditional and Minimal.
- Live editor for Groom/Husband name, Bride/Wife name, wedding date, wedding time, venue, address and message.
- Save and reopen cards in a device-local collection.
- Mark favourite designs.
- Export a 1600 × 2240 PNG, share where the browser supports file sharing, or print/save as PDF.
- PWA installation support and an offline app shell after the first successful load.
- No sign-in or server-side storage: saved card details remain in the browser's local storage.

## Main files

- `index.html` — app interface, template catalogue, live SVG renderer and editor logic.
- `sw.js` — service worker and offline cache.
- `manifest.webmanifest` — installable app metadata.
- `icon.svg` — app icon.

## Important release notes

- The web/PWA app is the current upgraded version.
- The Android WebView source at `android/app/src/main/assets/index.html` has not yet been synchronized with this release. Sync it only after the web version has been checked on mobile.
- Android APK build and app-store publishing are separate later steps. No Play Store upload is part of this release.
- The previous three-page flipbook is preserved on branch `backup/before-template-gallery-2027-01-02`.

## Local data and privacy

Saved invitations and favourites are kept in the current browser on the current device. Clearing browser site data can remove them, so download important cards as PNG backups.
