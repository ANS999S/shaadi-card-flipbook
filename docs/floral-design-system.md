# Floral invitation design system

Research reference: 2 January 2027. The visual benchmark was the general invitation-design language used by Greetings Island and other stationery platforms: generous floral framing, clear negative space for wording, coordinated colourways and a card preview that communicates the finished result before editing.

This is an original implementation. It does not copy any one provider's template artwork, wording layout or source assets.

## Design rules

1. **Flowers frame the message.** Every built-in template uses vector flowers, petals, leaves, buds and botanical stems. No stock people or animal illustrations are included in the template artwork.
2. **Names remain the focal point.** Floral clusters stay around corners, outer edges, top and bottom bands, or side vines. The central wording zone is kept open for editable names, event information and a personal message.
3. **Gallery preview matches the export.** The gallery tile, featured card and editor all call the same card SVG renderer. The same template art therefore appears in the gallery, PNG export, card print and keepsake print set.
4. **Vector first.** The floral art module generates SVG shapes rather than raster stock imagery. It remains sharp at thumbnail, phone-screen and print resolution.
5. **No fixed couple identity.** A monogram is shown by default. A personal photo remains optional and only appears when the user chooses to upload one.
6. **Keep the design suite coherent.** Future envelope liners, event schedule inserts, RSVP inserts and thank-you pages should reuse the selected template's palette and floral family without crowding the wording.

## Current collection

The first refresh maps all 30 invitation cards to original botanical compositions. It uses 15 edge-composition families with distinct floral type, scale and orientation treatments, combined with the app's 10 colour palettes.

Composition families include:
- Four-corner bouquets with delicate side vines.
- Top-and-bottom paired bouquets.
- Vertical jasmine/eucalyptus-style side garlands.
- Diagonal corner cascades.
- Top/bottom floral bands with open text space.
- Side sprays and small flower accents.
- Garden-edge wildflower arrangements.
- Asymmetric corner blossoms.
- Wreath-like side framing and fine botanical scrolls.

The visible design tags name the floral mood (for example Peony Crest, Rose Cascade, Wildflower, Jasmine Vine, Lily Border, Orchid Spray and Eucalyptus). Existing categories such as Royal, Modern, Classic, Traditional and Minimal describe the overall mood, not a non-floral image type.

## First-open experience

The gallery opens with a featured floral card preview and a direct Customize action. This gives a new visitor a real card example immediately rather than only a logo or decorative stamp. The featured preview is generated from the same renderer as the editor.

## Quality checks

The floral artwork tests check:
- Exactly 30 named botanical styles are available.
- All 30 generated artwork strings are distinct.
- The artwork consists of vector flower and leaf shapes.
- The artwork has no external image, video or embedded HTML asset.

The web workflow also syntax-checks the inline application module and the standalone SVG renderer. Visual review on small Android screens and physical proof printing remain necessary before a production release.

## Visual quality pass — January 2027

The latest refresh increases the size and density of each bouquet, adds overlapping petal layers, soft radial colour transitions, fine petal highlights, more botanical leaf detail and stronger individual flower silhouettes. The 30 named styles now use more recognisable visual treatments (including peonies, roses, daisies/cornflowers, jasmine, lilies, orchids, cherry blossoms, eucalyptus, marigolds, camellias, lavender, magnolia, tulips, sunflowers and iris).

This remains original SVG artwork with a watercolor-inspired finish; it is not claimed to be a hand-painted raster watercolor collection. The 30 cards retain different edge compositions, and the same SVG renderer still supplies gallery, editor, PNG and print outputs.

## Asset and licensing rule

Do not copy a competitor's card, download its decorative artwork for reuse, or remove its branding/watermark. Greetings Island's terms reserve rights in its platform designs and artwork; its print release states personal, non-commercial use only. Where third-party artwork is useful, use only assets whose individual license permits the intended commercial use, record the author/source/license and comply with attribution/share-alike requirements. Openclipart states that its clipart is released under CC0, while Wikimedia Commons items can have different license and attribution requirements; verify each file page before shipping an asset.

## Next visual improvements

The next design pass should focus on high-resolution watercolor-like textures, better font pairing and line spacing, alternate layouts for long regional-language names, and a matching stationery suite. Add each improvement only after checking that names, dates, venue information and print-safe margins remain readable.


## Premium raster artwork pilot

The Peony Crest front artwork now uses a separately generated watercolor-style raster background with an intentionally blank center. Invitation wording, names, date and venue remain app-rendered SVG text so they stay editable and correctly localized. The raster artwork is served from the app's own GitHub Pages origin, included in the service-worker shell, and used by the same card renderer for gallery, editor and export.

This is the first visual pilot, not a claim that all 30 designs already have 30 separate generated backgrounds. The other 29 continue using their original individual vector compositions while the premium artwork collection is expanded and checked one by one. Generated imagery reduces the risk of reusing a competitor's artwork, but does not itself guarantee that every use is free of third-party rights claims; each image still needs an originality and licensing review before commercial rollout.
