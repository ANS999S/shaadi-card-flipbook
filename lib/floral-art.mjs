const FOLIAGE = ["#71856b", "#8b9b79", "#a9b48c", "#566c5b"];
const STYLE_NAMES = [
  "Peony Crest", "Garden Rose Cascade", "Cornflower Meadow", "Jasmine Garland", "Stargazer Lily",
  "Cattleya Orchid", "Ranunculus Bouquet", "Cherry Blossom", "Eucalyptus Garden", "Marigold",
  "Camellia", "Lavender Fields", "Anemone", "Magnolia", "Tulip Garden",
  "Clematis Vine", "Sweet Pea", "Dahlia", "Zinnia", "Gardenia",
  "Daisy", "Hydrangea", "Freesia", "Delphinium", "Moonflower",
  "Sunflower", "Poppy", "Cosmos", "Hibiscus", "Bearded Iris",
];

function n(value, fallback = 0) {
  return Number.isFinite(Number(value)) ? Number(value) : fallback;
}

function leaf(x, y, scale, angle, fill, opacity = 0.94) {
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')" opacity="' + opacity + '">'
    + '<path d="M0 0 C8 -27 40 -43 65 -14 C52 12 23 22 0 0Z" fill="' + fill + '" stroke="#52684f" stroke-opacity=".38" stroke-width="1.5"/>'
    + '<path d="M2 -1 Q29 -17 61 -14" fill="none" stroke="#f8f5e8" stroke-opacity=".82" stroke-width="1.8" stroke-linecap="round"/>'
    + '<path d="M18 -8 Q20 -19 17 -25 M30 -12 Q35 -24 42 -27 M23 -6 Q17 1 11 4 M39 -11 Q42 -2 48 2" fill="none" stroke="#f8f5e8" stroke-opacity=".48" stroke-width="1.15" stroke-linecap="round"/>'
    + '<path d="M3 0 Q24 -12 55 -14" fill="none" stroke="#385642" stroke-opacity=".25" stroke-width=".8"/>'
    + '</g>';
}
function petalPath(width, length, shape) {
  if (shape === "pointed") {
    return "M0 0 C" + (-width) + " " + (-length * .24) + " " + (-width * .8) + " " + (-length * .88) + " 0 " + (-length) + " C" + (width * .8) + " " + (-length * .88) + " " + width + " " + (-length * .24) + " 0 0Z";
  }
  if (shape === "heart") {
    return "M0 0 C" + (-width * 1.15) + " " + (-length * .28) + " " + (-width * .9) + " " + (-length * .96) + " " + (-width * .18) + " " + (-length * .74) + " C" + (-width * .04) + " " + (-length * .99) + " " + (width * .04) + " " + (-length * .99) + " " + (width * .18) + " " + (-length * .74) + " C" + (width * .9) + " " + (-length * .96) + " " + (width * 1.15) + " " + (-length * .28) + " 0 0Z";
  }
  if (shape === "spoon") {
    return "M0 0 C" + (-width * 1.05) + " " + (-length * .25) + " " + (-width * 1.22) + " " + (-length * .9) + " 0 " + (-length) + " C" + (width * 1.22) + " " + (-length * .9) + " " + (width * 1.05) + " " + (-length * .25) + " 0 0Z";
  }
  return "M0 0 C" + (-width * 1.05) + " " + (-length * .32) + " " + (-width * .92) + " " + (-length) + " 0 " + (-length * .96) + " C" + (width * .92) + " " + (-length) + " " + (width * 1.05) + " " + (-length * .32) + " 0 0Z";
}

function petalRing(radius, count, width, length, color, shape = "round", offset = 0, opacity = .96) {
  let result = "";
  for (let i = 0; i < count; i += 1) {
    const angle = offset + (360 / count) * i;
    const d = petalPath(width, length, shape);
    result += '<g transform="rotate(' + angle + ')"><path d="' + d + '" fill="' + color + '" fill-opacity="' + opacity + '" stroke="#fffaf2" stroke-opacity=".86" stroke-width="' + Math.max(.9, radius * .024) + '"/>';
    result += '<path d="M0 -' + (length * .18) + ' Q' + (-width * .14) + ' -' + (length * .43) + ' 0 -' + (length * .77) + '" fill="none" stroke="#fffaf2" stroke-opacity=".42" stroke-width="' + Math.max(.7, radius * .012) + '" stroke-linecap="round"/></g>';
  }
  return result;
}

function bloom(x, y, radius, palette, style = 0, seed = 0) {
  const species = ((Math.round(n(style, 0)) % 30) + 30) % 30;
  const colors = [palette[5], palette[3], palette[2], "#f8e9dc"];
  const c1 = colors[(species + seed) % colors.length];
  const c2 = colors[(species + seed + 1) % colors.length];
  const c3 = colors[(species + seed + 2) % colors.length];
  const r = radius;
  const uid = ("fl" + species + "_" + Math.round(x * 10) + "_" + Math.round(y * 10) + "_" + seed).replace(/[^a-zA-Z0-9_-]/g, "");
  const petal = "url(#" + uid + "_p)";
  const shade = "url(#" + uid + "_s)";
  const light = "url(#" + uid + "_l)";
  const centre = '<circle cx="0" cy="0" r="' + (r * .2) + '" fill="' + palette[2] + '" stroke="#fff8e9" stroke-width="' + Math.max(1, r * .035) + '"/><circle cx="0" cy="0" r="' + (r * .105) + '" fill="#fff3d4"/><circle cx="-' + (r * .045) + '" cy="-' + (r * .04) + '" r="' + (r * .035) + '" fill="#fffdf3" opacity=".8"/>';
  let art = '<g transform="translate(' + x + ' ' + y + ')"><defs>';
  art += '<radialGradient id="' + uid + '_p" cx="38%" cy="28%" r="78%"><stop offset="0" stop-color="#fffaf0" stop-opacity=".96"/><stop offset=".23" stop-color="' + c1 + '"/><stop offset=".72" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></radialGradient>';
  art += '<radialGradient id="' + uid + '_s" cx="44%" cy="34%" r="76%"><stop offset="0" stop-color="#fff7ed"/><stop offset=".35" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></radialGradient>';
  art += '<radialGradient id="' + uid + '_l" cx="38%" cy="25%" r="80%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".48" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>';
  art += '</defs><circle cx="0" cy="0" r="' + (r * 1.08) + '" fill="' + c1 + '" opacity=".075"/>';
  switch (species) {
    case 0: // Peony: broad, ruffled, layered petals
      art += petalRing(r, 18, r * .25, r * .88, petal, "heart", 5, .95);
      art += petalRing(r * .68, 15, r * .22, r * .62, shade, "round", 17, .98);
      art += petalRing(r * .35, 10, r * .17, r * .42, light, "heart", 7, 1);
      art += petalRing(r * .12, 6, r * .09, r * .24, petal, "round", 0, 1) + centre;
      break;
    case 1: // Rose: layered cup and curled inner petals
      art += petalRing(r, 11, r * .3, r * .78, shade, "round", 3, .92);
      art += petalRing(r * .68, 10, r * .27, r * .64, petal, "heart", 25, .98);
      art += petalRing(r * .38, 8, r * .2, r * .47, light, "heart", 11, 1);
      art += petalRing(r * .15, 5, r * .12, r * .29, shade, "heart", 22, 1);
      art += '<path d="M-' + (r * .2) + ' ' + (r * .06) + ' C-' + (r * .5) + ' -' + (r * .32) + ' ' + (r * .06) + ' -' + (r * .55) + ' ' + (r * .26) + ' -' + (r * .1) + ' C' + (r * .54) + ' ' + (r * .23) + ' ' + (r * .23) + ' ' + (r * .53) + ' -' + (r * .08) + ' ' + (r * .23) + ' C-' + (r * .25) + ' ' + (r * .03) + ' ' + (r * .09) + ' -' + (r * .2) + ' ' + (r * .2) + ' -' + (r * .2) + '" fill="none" stroke="' + palette[3] + '" stroke-width="' + (r * .055) + '" stroke-linecap="round" opacity=".8"/>' + centre;
      break;
    case 2: // Cornflower: fringed blue meadow flower
      art += petalRing(r, 16, r * .115, r * .72, light, "spoon", 0, .99);
      art += petalRing(r * .77, 12, r * .09, r * .5, petal, "pointed", 15, .95);
      art += '<circle cx="0" cy="0" r="' + (r * .27) + '" fill="#b87936" stroke="#fff1d2" stroke-width="2"/>';
      for (let i = 0; i < 17; i += 1) {
        const angle = i * Math.PI * 2 / 17;
        art += '<circle cx="' + (Math.cos(angle) * r * .19) + '" cy="' + (Math.sin(angle) * r * .19) + '" r="' + (r * .027) + '" fill="#f3d48f"/>';
      }
      art += '<circle cx="0" cy="0" r="' + (r * .065) + '" fill="#6f4929"/>';
      break;
    case 3: // Jasmine: five open ivory petals
      art += petalRing(r, 5, r * .37, r * .78, "#fffaf0", "heart", 8, .99);
      art += petalRing(r * .4, 5, r * .17, r * .42, "#f7e8c9", "round", 44, .98) + centre;
      break;
    case 4: // Lily: long recurved petals with fine freckles
      art += petalRing(r, 6, r * .23, r * 1.03, petal, "pointed", 0, .97);
      art += petalRing(r * .58, 3, r * .13, r * .72, light, "pointed", 30, .9);
      for (let i = 0; i < 11; i += 1) {
        const px = (i - 5) * r * .055;
        art += '<circle cx="' + px + '" cy="-' + (r * (.15 + Math.abs(i - 5) * .075)) + '" r="' + (r * .022) + '" fill="' + palette[3] + '" opacity=".7"/>';
      }
      art += '<path d="M0 ' + (r * .02) + ' Q' + (r * .08) + ' -' + (r * .48) + ' ' + (r * .2) + ' -' + (r * .85) + '" stroke="#fff9eb" stroke-width="' + (r * .035) + '" fill="none"/>' + centre;
      break;
    case 5: // Orchid: five wide petals with a sculpted lip
      art += petalRing(r, 5, r * .38, r * .82, petal, "spoon", 0, .94);
      art += petalRing(r * .45, 3, r * .2, r * .54, light, "round", 35, .9);
      art += '<path d="M-' + (r * .42) + ' 0 C-' + (r * .61) + ' ' + (r * .42) + ' -' + (r * .25) + ' ' + (r * .95) + ' 0 ' + (r * .9) + ' C' + (r * .25) + ' ' + (r * .95) + ' ' + (r * .61) + ' ' + (r * .42) + ' ' + (r * .42) + ' 0 Q0 -' + (r * .15) + ' -' + (r * .42) + ' 0Z" fill="' + shade + '" stroke="#fff7eb" stroke-width="2"/><path d="M-' + (r * .18) + ' ' + (r * .43) + ' Q0 ' + (r * .12) + ' ' + (r * .18) + ' ' + (r * .43) + ' Q0 ' + (r * .76) + ' -' + (r * .18) + ' ' + (r * .43) + 'Z" fill="#d9a34f" opacity=".88"/>' + centre;
      break;
    case 6: // Ranunculus: tightly layered rounded petals
      art += petalRing(r, 17, r * .22, r * .78, petal, "round", 3, .97);
      art += petalRing(r * .72, 15, r * .19, r * .62, shade, "round", 17, .99);
      art += petalRing(r * .42, 12, r * .15, r * .43, light, "round", 8, 1);
      art += petalRing(r * .16, 8, r * .095, r * .27, petal, "round", 0, 1) + centre;
      break;
    case 7: // Cherry blossom with notched petals
      art += petalRing(r, 5, r * .35, r * .76, "#fff5ed", "heart", 0, .99);
      art += petalRing(r * .32, 5, r * .13, r * .35, "#f3d8d0", "round", 30, .96);
      art += '<circle cx="0" cy="0" r="' + (r * .14) + '" fill="#d9a06a"/>';
      for (let i = 0; i < 9; i += 1) {
        const angle = i * Math.PI * 2 / 9;
        art += '<path d="M0 0 L' + (Math.cos(angle) * r * .39) + ' ' + (Math.sin(angle) * r * .39) + '" stroke="#c58b67" stroke-width="' + (r * .025) + '" fill="none"/>';
      }
      break;
    case 8: // Eucalyptus: silver-dollar foliage rosette
      art += '<circle cx="0" cy="0" r="' + (r * .22) + '" fill="' + shade + '" stroke="#fff" stroke-width="2"/>';
      for (let i = 0; i < 8; i += 1) {
        const angle = i * 45;
        art += '<g transform="rotate(' + angle + ')"><ellipse cx="0" cy="-' + (r * .65) + '" rx="' + (r * .3) + '" ry="' + (r * .45) + '" fill="' + FOLIAGE[i % FOLIAGE.length] + '" stroke="#eef1e3" stroke-width="2"/><path d="M0 -' + (r * .33) + ' L0 -' + (r * .96) + '" stroke="#f8f6e8" stroke-opacity=".8" stroke-width="1.7"/></g>';
      }
      break;
    case 9: // Marigold: full, layered pom-pom flower
      art += petalRing(r, 30, r * .12, r * .67, "#e7a14b", "pointed", 0, 1);
      art += petalRing(r * .68, 22, r * .105, r * .48, "#d97732", "round", 9, 1);
      art += petalRing(r * .35, 14, r * .09, r * .3, "#f1bc64", "round", 17, 1) + centre;
      break;
    case 10: // Camellia: neat, rounded, overlapping petals
      art += petalRing(r, 12, r * .31, r * .81, petal, "round", 9, .98);
      art += petalRing(r * .62, 10, r * .24, r * .58, shade, "round", 28, .99);
      art += petalRing(r * .28, 7, r * .14, r * .38, light, "round", 0, 1) + centre;
      break;
    case 11: // Lavender: tall clustered florets on a flowering spike
      art += '<path d="M0 ' + (r * .92) + ' Q-' + (r * .14) + ' 0 0 -' + (r * .95) + '" fill="none" stroke="#71856b" stroke-width="' + (r * .075) + '"/>';
      for (let i = 0; i < 9; i += 1) {
        const yy = r * .58 - i * r * .145;
        art += '<ellipse cx="-' + (r * .18) + '" cy="' + yy + '" rx="' + (r * .22) + '" ry="' + (r * .14) + '" fill="' + (i % 2 ? "#a58ac6" : "#8065a7") + '" stroke="#f8efff" stroke-width="1.6" transform="rotate(-24 -' + (r * .18) + ' ' + yy + ')"/>';
        art += '<ellipse cx="' + (r * .18) + '" cy="' + (yy - r * .055) + '" rx="' + (r * .22) + '" ry="' + (r * .14) + '" fill="#bea8d8" stroke="#f8efff" stroke-width="1.6" transform="rotate(24 ' + (r * .18) + ' ' + (yy - r * .055) + ')"/>';
      }
      art += '<path d="M0 ' + (r * .85) + ' Q-' + (r * .35) + ' ' + (r * .57) + ' -' + (r * .72) + ' ' + (r * .49) + ' M0 ' + (r * .66) + ' Q' + (r * .34) + ' ' + (r * .42) + ' ' + (r * .67) + ' ' + (r * .36) + '" stroke="#71856b" stroke-width="2.6" fill="none"/>';
      break;
    case 12: // Anemone: silk petals around a dark contrasting eye
      art += petalRing(r, 8, r * .31, r * .92, "#fffaf2", "round", 8, .99);
      art += petalRing(r * .7, 8, r * .2, r * .62, petal, "heart", 30, .95);
      art += '<circle cx="0" cy="0" r="' + (r * .27) + '" fill="#493b42" stroke="#e8c68a" stroke-width="2"/>';
      for (let i = 0; i < 16; i += 1) { const a = i * Math.PI * 2 / 16; art += '<circle cx="' + (Math.cos(a) * r * .2) + '" cy="' + (Math.sin(a) * r * .2) + '" r="' + (r * .025) + '" fill="#d8b15f"/>'; }
      break;
    case 13: // Magnolia: large, waxy cup petals
      art += petalRing(r, 7, r * .32, r * 1.02, "#fff5e9", "spoon", 0, .99);
      art += petalRing(r * .48, 4, r * .19, r * .7, light, "pointed", 24, .93) + centre;
      break;
    case 14: // Tulip: cupped silhouette with two petal lobes
      art += '<path d="M-' + (r * .65) + ' ' + (r * .42) + ' C-' + (r * .92) + ' -' + (r * .24) + ' -' + (r * .48) + ' -' + (r * .98) + ' -' + (r * .08) + ' -' + (r * .7) + ' C' + (r * .16) + ' -' + (r * 1.04) + ' ' + (r * .28) + ' -' + (r * .94) + ' ' + (r * .6) + ' -' + (r * .78) + ' C' + (r * .94) + ' -' + (r * .28) + ' ' + (r * .91) + ' ' + (r * .4) + ' ' + (r * .65) + ' ' + (r * .42) + ' Q0 ' + (r * .88) + ' -' + (r * .65) + ' ' + (r * .42) + 'Z" fill="' + petal + '" stroke="#fff8ec" stroke-width="2.4"/><path d="M0 ' + (r * .42) + ' Q0 ' + (r * .93) + ' 0 ' + (r * 1.28) + '" fill="none" stroke="#71856b" stroke-width="3"/>';
      break;
    case 15: // Clematis: pointed star petals with a contrasting crown
      art += petalRing(r, 6, r * .27, r * 1.02, petal, "pointed", 0, .98);
      art += petalRing(r * .52, 6, r * .16, r * .7, shade, "pointed", 30, .98);
      art += '<circle cx="0" cy="0" r="' + (r * .18) + '" fill="#d6b15e" stroke="#fff4d8" stroke-width="2"/>';
      for (let i = 0; i < 7; i += 1) { const a = i * Math.PI * 2 / 7; art += '<circle cx="' + (Math.cos(a) * r * .25) + '" cy="' + (Math.sin(a) * r * .25) + '" r="' + (r * .035) + '" fill="#7a5433"/>'; }
      break;
    case 16: // Sweet pea: fluttering, asymmetric ruffled petals
      art += '<path d="M-' + (r * .7) + ' ' + (r * .35) + ' C-' + (r * 1.02) + ' -' + (r * .12) + ' -' + (r * .45) + ' -' + (r * .92) + ' 0 -' + (r * .66) + ' C' + (r * .55) + ' -' + (r * 1.02) + ' ' + (r * .95) + ' -' + (r * .46) + ' ' + (r * .62) + ' ' + (r * .12) + ' C' + (r * .98) + ' ' + (r * .62) + ' ' + (r * .28) + ' ' + (r * .86) + ' -' + (r * .18) + ' ' + (r * .56) + ' C-' + (r * .56) + ' ' + (r * .84) + ' -' + (r * .88) + ' ' + (r * .69) + ' -' + (r * .7) + ' ' + (r * .35) + 'Z" fill="' + petal + '" stroke="#fff8ec" stroke-width="2.1"/>';
      art += '<path d="M-' + (r * .42) + ' ' + (r * .18) + ' Q0 -' + (r * .24) + ' ' + (r * .47) + ' ' + (r * .18) + ' Q0 ' + (r * .61) + ' -' + (r * .42) + ' ' + (r * .18) + 'Z" fill="' + shade + '" stroke="#fff8ee" stroke-width="1.5"/>' + centre;
      break;
    case 17: // Dahlia: many sharply layered petals
      art += petalRing(r, 22, r * .13, r * .94, petal, "pointed", 0, 1);
      art += petalRing(r * .72, 18, r * .12, r * .68, shade, "pointed", 11, 1);
      art += petalRing(r * .43, 14, r * .1, r * .43, light, "pointed", 19, 1) + centre;
      break;
    case 18: // Zinnia: rounded overlapping petals and seed core
      art += petalRing(r, 17, r * .2, r * .77, petal, "round", 5, .99);
      art += petalRing(r * .63, 14, r * .15, r * .55, shade, "round", 20, .99);
      art += '<circle cx="0" cy="0" r="' + (r * .24) + '" fill="#8f5c39" stroke="#fff0d6" stroke-width="2.2"/>';
      for (let i = 0; i < 18; i += 1) { const a = i * Math.PI * 2 / 18; art += '<circle cx="' + (Math.cos(a) * r * .17) + '" cy="' + (Math.sin(a) * r * .17) + '" r="' + (r * .026) + '" fill="#f0c77c"/>'; }
      break;
    case 19: // Gardenia: creamy sculpted petals with a soft spiral
      art += petalRing(r, 7, r * .34, r * .9, "#fffaf0", "round", 0, 1);
      art += petalRing(r * .62, 6, r * .26, r * .65, "#f4e7d2", "heart", 22, .99);
      art += petalRing(r * .3, 5, r * .17, r * .4, "#fffdf5", "heart", 40, 1) + centre;
      break;
    case 20: // Daisy: clean white rays and golden pollen disk
      art += petalRing(r, 18, r * .105, r * .75, "#fffdf1", "spoon", 0, 1);
      art += '<circle cx="0" cy="0" r="' + (r * .28) + '" fill="#e6ae45" stroke="#fff0c8" stroke-width="2"/>';
      for (let i = 0; i < 22; i += 1) { const a = i * Math.PI * 2 / 22; art += '<circle cx="' + (Math.cos(a) * r * .2) + '" cy="' + (Math.sin(a) * r * .2) + '" r="' + (r * .025) + '" fill="#8a5c2d"/>'; }
      break;
    case 21: // Hydrangea: rounded cluster of four-petal florets
      for (let i = 0; i < 7; i += 1) { const a = i * Math.PI * 2 / 7; const px = Math.cos(a) * r * .42; const py = Math.sin(a) * r * .42; art += '<g transform="translate(' + px + ' ' + py + ')">' + petalRing(r * .34, 4, r * .15, r * .35, petal, "round", 45, .98) + '<circle cx="0" cy="0" r="' + (r * .065) + '" fill="#d5ad59"/></g>'; }
      art += '<g>' + petalRing(r * .4, 4, r * .17, r * .38, shade, "round", 45, 1) + '<circle cx="0" cy="0" r="' + (r * .08) + '" fill="#e1bc6c"/></g>';
      break;
    case 22: // Freesia: open trumpet-shaped petals
      art += petalRing(r, 6, r * .25, r * .84, "#fff4dc", "spoon", 0, .99);
      art += '<path d="M-' + (r * .48) + ' ' + (r * .1) + ' Q-' + (r * .65) + ' -' + (r * .65) + ' 0 -' + (r * .76) + ' Q' + (r * .65) + ' -' + (r * .65) + ' ' + (r * .48) + ' ' + (r * .1) + ' Q0 ' + (r * .62) + ' -' + (r * .48) + ' ' + (r * .1) + 'Z" fill="' + shade + '" stroke="#fff8ed" stroke-width="2"/>' + centre;
      break;
    case 23: // Delphinium: tall blue florets with fine spurs
      for (let i = 0; i < 5; i += 1) { const yy = (i - 2) * r * .31; art += '<g transform="translate(' + ((i % 2 ? 1 : -1) * r * .18) + ' ' + yy + ')">' + petalRing(r * .31, 5, r * .13, r * .29, (i % 2 ? petal : shade), "pointed", 18, .98) + '<circle cx="0" cy="0" r="' + (r * .045) + '" fill="#f1d891"/></g>'; }
      art += '<path d="M0 ' + (r * .78) + ' Q' + (r * .16) + ' 0 0 -' + (r * .88) + '" stroke="#71856b" stroke-width="3" fill="none"/>';
      break;
    case 24: // Night garden: pale moonflower with a gilded centre
      art += petalRing(r, 7, r * .25, r * 1.05, "#f6f0ff", "pointed", 0, .99);
      art += petalRing(r * .46, 5, r * .15, r * .64, "#e6def6", "round", 18, .98);
      art += '<circle cx="0" cy="0" r="' + (r * .23) + '" fill="#d7b36d" stroke="#fff6d8" stroke-width="2"/><circle cx="0" cy="0" r="' + (r * .1) + '" fill="#fff7d9"/>';
      break;
    case 25: // Golden botanics: large sunflower with seeded centre
      art += petalRing(r, 24, r * .13, r * .93, "#e5b34d", "pointed", 0, 1);
      art += petalRing(r * .77, 18, r * .1, r * .6, "#f2cb72", "round", 7, 1);
      art += '<circle cx="0" cy="0" r="' + (r * .32) + '" fill="#704b2d" stroke="#f4d18a" stroke-width="3"/>';
      for (let i = 0; i < 28; i += 1) {
        const angle = i * 2.4;
        art += '<circle cx="' + (Math.cos(angle) * r * .24) + '" cy="' + (Math.sin(angle) * r * .24) + '" r="' + (r * .027) + '" fill="#eac77c"/>';
      }
      break;
    case 26: // Poppy: broad, lightly crinkled petals and dark seed centre
      art += petalRing(r, 5, r * .39, r * .95, petal, "heart", 0, .97);
      art += petalRing(r * .62, 5, r * .27, r * .67, shade, "round", 24, .93);
      art += '<circle cx="0" cy="0" r="' + (r * .24) + '" fill="#332d35" stroke="#d7b36d" stroke-width="2.5"/>';
      for (let i = 0; i < 13; i += 1) { const a = i * Math.PI * 2 / 13; art += '<circle cx="' + (Math.cos(a) * r * .17) + '" cy="' + (Math.sin(a) * r * .17) + '" r="' + (r * .026) + '" fill="#e5c27c"/>'; }
      break;
    case 27: // Cosmos: eight delicate, widely spaced petals
      art += petalRing(r, 8, r * .2, r * 1.03, light, "spoon", 0, .99);
      art += petalRing(r * .56, 8, r * .12, r * .67, petal, "pointed", 22, .92) + centre;
      break;
    case 28: // Hibiscus: five broad petals and a prominent stamen
      art += petalRing(r, 5, r * .39, r * .92, petal, "spoon", 0, .98);
      art += '<path d="M0 0 Q' + (r * .24) + ' -' + (r * .42) + ' ' + (r * .15) + ' -' + (r * .98) + '" stroke="#f4d18a" stroke-width="' + (r * .065) + '" fill="none" stroke-linecap="round"/>';
      for (let i = 0; i < 7; i += 1) art += '<circle cx="' + (r * .15 + i * r * .013) + '" cy="' + (-r * .98 - i * r * .006) + '" r="' + (r * .045) + '" fill="#d99c44"/>';
      art += '<circle cx="0" cy="0" r="' + (r * .14) + '" fill="' + shade + '"/>';
      break;
    case 29: // Iris: upright standards with broad falling petals
      art += petalRing(r, 3, r * .32, r * .98, "#8c78b4", "pointed", 0, .98);
      art += '<path d="M-' + (r * .72) + ' 0 C-' + (r * .9) + ' ' + (r * .28) + ' -' + (r * .74) + ' ' + (r * .9) + ' 0 ' + (r * .82) + ' C' + (r * .74) + ' ' + (r * .9) + ' ' + (r * .9) + ' ' + (r * .28) + ' ' + (r * .72) + ' 0Z" fill="#b6a1d2" stroke="#fff7ed" stroke-width="2"/>';
      break;
    default:
      art += petalRing(r, 10, r * .27, r * .76, petal, "round", seed * 9, .97);
      art += petalRing(r * .52, 7, r * .17, r * .49, shade, "heart", 20, .99) + centre;
      break;
  }
  if ([2, 7, 9, 10, 25].includes(species)) {
    for (let i = 0; i < 12; i += 1) {
      const angle = i * Math.PI / 6;
      art += '<circle cx="' + (Math.cos(angle) * r * .13) + '" cy="' + (Math.sin(angle) * r * .13) + '" r="' + (r * .03) + '" fill="#9b713a"/>';
    }
  }
  art += '<ellipse cx="0" cy="0" rx="' + (r * .08) + '" ry="' + (r * .13) + '" fill="' + palette[2] + '" fill-opacity=".52" stroke="#fff8e9" stroke-width=".8"/>';
  art += '</g>';
  return art;
}
function sprig(x, y, scale, angle, palette, style = 0, flip = 1) {
  const greens = FOLIAGE;
  const leaves = [
    leaf(-22, 87, .92, -151, greens[(style + 0) % greens.length]),
    leaf(15, 72, .9, -26, greens[(style + 1) % greens.length]),
    leaf(-18, 49, .8, -150, greens[(style + 2) % greens.length]),
    leaf(18, 28, .76, -31, greens[(style + 3) % greens.length]),
    leaf(-9, 5, .66, -144, greens[(style + 1) % greens.length]),
    leaf(12, -16, .55, -34, greens[(style + 2) % greens.length]),
  ];
  const flowers = bloom(0, -42, 23, palette, style, style + 1)
    + bloom(-16, -6, 13, palette, style + 1, style + 2)
    + bloom(18, 12, 12, palette, style + 2, style + 3);
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + (scale * flip) + ' ' + scale + ')">'
    + '<path d="M0 116 C-22 75 24 48 0 -57" fill="none" stroke="#73856b" stroke-width="3.1" stroke-linecap="round"/>'
    + leaves.join("") + flowers + '</g>';
}
function bouquet(x, y, scale, angle, palette, style = 0, mirror = 1) {
  const greenery = [
    leaf(-74, 73, 1.08, -154, FOLIAGE[(style + 0) % 4]),
    leaf(-49, 103, .96, -142, FOLIAGE[(style + 1) % 4]),
    leaf(-13, 87, 1.02, -28, FOLIAGE[(style + 2) % 4]),
    leaf(23, 70, .97, -21, FOLIAGE[(style + 3) % 4]),
    leaf(58, 51, .92, -25, FOLIAGE[(style + 0) % 4]),
    leaf(78, 20, .76, -39, FOLIAGE[(style + 1) % 4]),
    leaf(-88, 34, .78, -164, FOLIAGE[(style + 2) % 4]),
    leaf(6, 30, .82, -145, FOLIAGE[(style + 3) % 4]),
  ];
  const stems = '<path d="M0 132 Q-42 77 0 4 M0 132 Q38 83 56 18 M0 132 Q-79 90 -93 28 M0 132 Q73 94 105 38 M0 132 Q-16 66 8 -31" fill="none" stroke="#6f886c" stroke-width="3.1" stroke-linecap="round"/>'
    + '<path d="M-44 97 Q-18 83 -7 48 M43 91 Q27 65 35 44 M-72 66 Q-48 54 -38 30" fill="none" stroke="#a3ad83" stroke-width="1.8" opacity=".8"/>';
  const blossoms = bloom(-4, -10, 48, palette, style, 1)
    + bloom(61, 25, 34, palette, style + 1, 2)
    + bloom(-62, 33, 31, palette, style + 2, 3)
    + bloom(15, -63, 23, palette, style + 3, 4)
    + bloom(-94, -9, 18, palette, style + 4, 5);
  const buds = '<circle cx="92" cy="-2" r="6.5" fill="' + palette[5] + '" stroke="#fff7e8" stroke-width="1.6"/><circle cx="-108" cy="24" r="5.5" fill="' + palette[2] + '" stroke="#fff7e8" stroke-width="1.4"/>';
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + (scale * mirror) + ' ' + scale + ')">'
    + '<ellipse cx="0" cy="32" rx="120" ry="104" fill="' + palette[5] + '" opacity=".09"/>'
    + stems + greenery.join("") + blossoms + buds + '</g>';
}
function tinyBloom(x, y, r, palette, style) {
  return `${bloom(x, y, r, palette, style, style + 3)}<path d="M${x} ${y + r * .8} q-8 15 -18 19 M${x} ${y + r * .8} q8 12 18 15" fill="none" stroke="#71856b" stroke-width="1.5"/>`;
}

function cornerPair(palette, style, y, mirror = 1, size = 0.76) {
  const x = mirror === 1 ? 53 : 747;
  return bouquet(x, y, size, mirror === 1 ? -14 : 14, palette, style, mirror);
}

function floralDecor(template, palette) {
  const number = Math.max(1, Math.min(30, Math.round(n(template.floralStyle, n(template.n, 1)) + (template.floralStyle === undefined ? 0 : 1))));
  const layout = (number - 1) % 15;
  const variant = Math.floor((number - 1) / 15);
  const style = number - 1;
  const small = variant ? 0.94 : 1.06;
  let art = '<g class="botanical-ornament" stroke-linecap="round" stroke-linejoin="round">';
  const vine = (x, y, flip, scale = 1) => `<g transform="translate(${x} ${y}) scale(${flip * scale} ${scale})"><path d="M0 0 C30 34 -18 76 8 111 C25 137 2 165 17 194" fill="none" stroke="#71856b" stroke-width="2.2"/>${leaf(12, 30, .67, -27, FOLIAGE[0])}${leaf(-5, 65, .63, -151, FOLIAGE[1])}${leaf(17, 103, .65, -26, FOLIAGE[2])}${leaf(7, 147, .58, -150, FOLIAGE[3])}${tinyBloom(4, 4, 11, palette, style)}${tinyBloom(17, 91, 8, palette, style + 1)}</g>`;
  const edgeDots = (y, offset = 0) => {
    for (let i = 0; i < 9; i += 1) {
      const x = 95 + i * 76 + (i % 2 ? offset : -offset);
      art += `<circle cx="${x}" cy="${y + (i % 2 ? 4 : -3)}" r="${i % 3 === 0 ? 3.2 : 2}" fill="${palette[2]}" opacity=".55"/>`;
    }
  };

  switch (layout) {
    case 0:
      art += cornerPair(palette, style, 120, 1, .9 * small);
      art += cornerPair(palette, style + 1, 1010, 1, .78 * small);
      art += cornerPair(palette, style + 2, 120, -1, .9 * small);
      art += cornerPair(palette, style + 3, 1010, -1, .78 * small);
      art += vine(35, 360, 1, .7) + vine(765, 360, -1, .7);
      break;
    case 1:
      art += bouquet(180, 122, .76 * small, -34, palette, style);
      art += bouquet(620, 122, .76 * small, 34, palette, style + 1, -1);
      art += bouquet(180, 1008, .72 * small, 210, palette, style + 2);
      art += bouquet(620, 1008, .72 * small, 150, palette, style + 3, -1);
      break;
    case 2:
      art += vine(38, 290, 1, 1.15 * small) + vine(762, 290, -1, 1.15 * small);
      art += bouquet(70, 480, .82 * small, -24, palette, style);
      art += bouquet(730, 690, .82 * small, 24, palette, style + 2, -1);
      break;
    case 3:
      art += bouquet(45, 122, .95 * small, -22, palette, style);
      art += sprig(142, 110, .82 * small, -24, palette, style + 1);
      art += bouquet(755, 995, .9 * small, 202, palette, style + 2, -1);
      art += sprig(660, 1020, .8 * small, 202, palette, style + 3, -1);
      art += tinyBloom(735, 180, 12, palette, style + 1);
      art += tinyBloom(62, 910, 12, palette, style + 2);
      break;
    case 4:
      art += bouquet(100, 95, .72 * small, -42, palette, style);
      art += bouquet(700, 95, .72 * small, 42, palette, style + 1, -1);
      art += bouquet(100, 1030, .72 * small, 222, palette, style + 2);
      art += bouquet(700, 1030, .72 * small, 138, palette, style + 3, -1);
      art += edgeDots(90, 8) + edgeDots(1030, 8);
      break;
    case 5:
      art += vine(54, 255, 1, 1.38 * small) + vine(746, 255, -1, 1.38 * small);
      art += bouquet(60, 460, .82 * small, -8, palette, style);
      art += bouquet(740, 650, .82 * small, 8, palette, style + 2, -1);
      art += tinyBloom(75, 245, 15, palette, style + 1);
      art += tinyBloom(725, 875, 15, palette, style + 3);
      break;
    case 6:
      for (let i = 0; i < 5; i += 1) {
        art += sprig(85 + i * 150, 100, .75 * small, -8 + i * 4, palette, style + i);
        art += sprig(85 + i * 150, 1014, .72 * small, 188 - i * 4, palette, style + i + 1, -1);
      }
      art += cornerPair(palette, style + 2, 130, 1, .62 * small);
      art += cornerPair(palette, style + 3, 130, -1, .62 * small);
      break;
    case 7:
      art += bouquet(56, 205, .82 * small, -12, palette, style);
      art += bouquet(744, 205, .82 * small, 12, palette, style + 1, -1);
      art += sprig(73, 780, .8 * small, 5, palette, style + 2);
      art += sprig(727, 780, .8 * small, -5, palette, style + 3, -1);
      art += tinyBloom(400, 95, 15, palette, style);
      art += tinyBloom(400, 1045, 15, palette, style + 1);
      break;
    case 8:
      art += bouquet(105, 140, .76 * small, -35, palette, style);
      art += bouquet(695, 140, .76 * small, 35, palette, style + 1, -1);
      art += bouquet(105, 1005, .76 * small, 215, palette, style + 2);
      art += bouquet(695, 1005, .76 * small, 145, palette, style + 3, -1);
      for (let y = 330; y <= 770; y += 145) {
        art += tinyBloom(54, y, 10, palette, style + y);
        art += tinyBloom(746, y + 65, 10, palette, style + y + 1);
      }
      break;
    case 9:
      art += bouquet(175, 95, .86 * small, -40, palette, style);
      art += bouquet(625, 95, .86 * small, 40, palette, style + 2, -1);
      art += sprig(70, 270, .78 * small, -10, palette, style + 1);
      art += sprig(730, 270, .78 * small, 10, palette, style + 3, -1);
      art += bouquet(175, 1030, .74 * small, 220, palette, style + 1);
      art += bouquet(625, 1030, .74 * small, 140, palette, style + 3, -1);
      break;
    case 10:
      art += bouquet(60, 110, .76 * small, -18, palette, style);
      art += sprig(142, 90, .72 * small, -30, palette, style + 1);
      art += bouquet(740, 110, .76 * small, 18, palette, style + 2, -1);
      art += sprig(658, 90, .72 * small, 30, palette, style + 3, -1);
      art += bouquet(60, 1020, .68 * small, 198, palette, style + 1);
      art += bouquet(740, 1020, .68 * small, 162, palette, style + 2, -1);
      break;
    case 11:
      art += bouquet(52, 290, .76 * small, -4, palette, style);
      art += bouquet(748, 290, .76 * small, 4, palette, style + 1, -1);
      art += bouquet(52, 800, .76 * small, 184, palette, style + 2);
      art += bouquet(748, 800, .76 * small, 176, palette, style + 3, -1);
      art += tinyBloom(400, 98, 18, palette, style + 1);
      art += tinyBloom(400, 1030, 18, palette, style + 3);
      break;
    case 12:
      art += vine(28, 220, 1, 1.28 * small) + vine(772, 220, -1, 1.28 * small);
      for (let y = 330; y <= 790; y += 150) {
        art += tinyBloom(50, y, 13, palette, style + y);
        art += tinyBloom(750, y + 60, 13, palette, style + y + 1);
      }
      art += bouquet(90, 105, .76 * small, -30, palette, style + 1);
      art += bouquet(710, 1010, .76 * small, 210, palette, style + 2, -1);
      break;
    case 13:
      art += bouquet(400, 95, .82 * small, 0, palette, style);
      art += bouquet(400, 1045, .74 * small, 180, palette, style + 1, -1);
      art += sprig(82, 330, .82 * small, -5, palette, style + 2);
      art += sprig(718, 750, .82 * small, 185, palette, style + 3, -1);
      break;
    default:
      art += bouquet(65, 120, .82 * small, -25, palette, style);
      art += bouquet(735, 120, .82 * small, 25, palette, style + 1, -1);
      art += bouquet(65, 1010, .82 * small, 205, palette, style + 2);
      art += bouquet(735, 1010, .82 * small, 155, palette, style + 3, -1);
      art += vine(24, 390, 1, .72 * small) + vine(776, 390, -1, .72 * small);
      art += edgeDots(85, 10) + edgeDots(1040, 10);
  }

  art += `<g fill="none" stroke="${palette[2]}" stroke-width="1.5" opacity=".64"><path d="M145 84 Q400 40 655 84"/><path d="M145 1036 Q400 1080 655 1036"/></g>`;
  art += "</g>";
  return art;
}

export { STYLE_NAMES, bloom, floralDecor, leaf, bouquet, sprig };
