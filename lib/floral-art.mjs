const FOLIAGE = ["#71856b", "#8b9b79", "#a9b48c", "#566c5b"];
const STYLE_NAMES = [
  "Peony Crest", "Rose Cascade", "Wildflower", "Jasmine Vine", "Lily Border",
  "Orchid Spray", "Garden Arch", "Blossom Frame", "Eucalyptus", "Marigold",
  "Camellia", "Lavender", "Rose Wreath", "Magnolia", "Tulip Garden",
  "Fern & Bloom", "Dainty Buds", "Vintage Garden", "Petal Garland", "Ivory Roses",
  "Spring Meadow", "Blush Bouquet", "Floral Corners", "Classic Botanics", "Night Garden",
  "Golden Botanics", "Soft Peonies", "Bloom Border", "Garden Romance", "Floral Scroll",
];

function n(value, fallback = 0) {
  return Number.isFinite(Number(value)) ? Number(value) : fallback;
}

function leaf(x, y, scale, angle, fill, opacity = 0.94) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" opacity="${opacity}">
    <path d="M0 0 C10 -16 29 -23 43 -7 C32 8 14 11 0 0Z" fill="${fill}" stroke="#536b54" stroke-opacity=".25" stroke-width="1"/>
    <path d="M2 -1 Q20 -7 40 -7" fill="none" stroke="#f8f2df" stroke-opacity=".7" stroke-width="1.25" stroke-linecap="round"/>
  </g>`;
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
    result += '<path d="' + petalPath(width, length, shape) + '" fill="' + color + '" fill-opacity="' + opacity + '" stroke="#fff9ef" stroke-opacity=".82" stroke-width="1.25" transform="rotate(' + angle + ')"/>';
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
  let art = '<g transform="translate(' + x + ' ' + y + ')">';
  const centre = '<circle cx="0" cy="0" r="' + (r * .19) + '" fill="' + palette[2] + '" stroke="#fff8e9" stroke-width="1.4"/><circle cx="0" cy="0" r="' + (r * .07) + '" fill="#fff5dc"/>';
  switch (species) {
    case 0: // Peony: layered, ruffled petals
    case 21:
    case 26:
      art += petalRing(r, 15, r * .27, r * .78, c1, "heart", 4, .94);
      art += petalRing(r * .53, 12, r * .2, r * .53, c2, "round", 15, .98);
      art += petalRing(r * .2, 8, r * .12, r * .33, c3, "heart", 0, 1) + centre;
      break;
    case 1: // Rose: curled overlapping cup petals
    case 12:
    case 17:
    case 19:
    case 28:
      art += petalRing(r, 9, r * .31, r * .7, c1, "round", 0, .9);
      art += petalRing(r * .58, 8, r * .25, r * .53, c2, "heart", 22, .97);
      art += petalRing(r * .24, 6, r * .17, r * .35, c3, "heart", 11, 1);
      art += '<path d="M-5 4 C-18 -9 1 -21 12 -9 C20 1 4 13 -7 7 C-15 1 -7 -8 1 -6" fill="none" stroke="' + palette[3] + '" stroke-width="' + (r * .1) + '" stroke-linecap="round"/>' + centre;
      break;
    case 2: // Wildflower daisy
    case 20:
    case 27:
      art += petalRing(r, 12, r * .13, r * .62, "#fff8e7", "spoon", 0, .98);
      art += petalRing(r * .7, 9, r * .09, r * .38, c1, "pointed", 20, .92) + centre;
      for (let i = 0; i < 9; i += 1) art += '<circle cx="' + (Math.cos(i * 2.4) * r * .11) + '" cy="' + (Math.sin(i * 2.4) * r * .11) + '" r="' + (r * .025) + '" fill="#72512e"/>';
      break;
    case 3: // Jasmine: five rounded white petals
    case 22:
      art += petalRing(r, 5, r * .34, r * .72, "#fffaf0", "heart", 8, .99);
      art += petalRing(r * .34, 5, r * .15, r * .35, "#f5e5c7", "round", 44, .95) + centre;
      break;
    case 4: // Lily: long pointed petals and stamens
      art += petalRing(r, 6, r * .22, r * .98, c1, "pointed", 0, .95);
      art += petalRing(r * .58, 3, r * .15, r * .7, "#fff4df", "pointed", 30, .95);
      art += '<path d="M0 0 Q' + (r * .08) + ' ' + (-r * .44) + ' ' + (r * .22) + ' ' + (-r * .75) + '" stroke="' + palette[2] + '" stroke-width="2.2" fill="none"/><circle cx="' + (r * .22) + '" cy="' + (-r * .75) + '" r="' + (r * .07) + '" fill="#c98742"/>' + centre;
      break;
    case 5: // Orchid: broad petals and a distinct lip
      art += petalRing(r, 5, r * .34, r * .73, c1, "spoon", 0, .94);
      art += '<path d="M-14 0 C-35 18 -25 49 0 54 C25 49 35 18 14 0 Q0 -10 -14 0Z" fill="' + c2 + '" stroke="#fff7eb" stroke-width="1.4"/><path d="M-12 24 Q0 9 12 24 Q0 40 -12 24Z" fill="' + palette[2] + '"/>' + centre;
      break;
    case 6:
      art += petalRing(r, 10, r * .24, r * .66, c1, "round", 8, .95);
      art += petalRing(r * .48, 8, r * .17, r * .43, c2, "round", 25, .98) + centre;
      break;
    case 7: // Cherry blossom
    case 18:
      art += petalRing(r, 5, r * .31, r * .64, "#fff5ed", "round", 0, .98);
      art += '<circle cx="0" cy="0" r="' + (r * .16) + '" fill="#d9a06a"/>';
      for (let i = 0; i < 7; i += 1) art += '<path d="M0 0 L' + (Math.cos(i * Math.PI / 3.5) * r * .3) + ' ' + (Math.sin(i * Math.PI / 3.5) * r * .3) + '" stroke="#c58b67" stroke-width="1.4"/>';
      break;
    case 8: // Eucalyptus: silver-dollar leaves and berries
    case 23:
      art += '<circle cx="0" cy="0" r="' + (r * .2) + '" fill="' + c2 + '" stroke="#fff" stroke-width="1"/>';
      for (let i = 0; i < 6; i += 1) {
        const a = i * 60;
        art += '<g transform="rotate(' + a + ')"><ellipse cx="0" cy="' + (-r * .64) + '" rx="' + (r * .27) + '" ry="' + (r * .39) + '" fill="' + FOLIAGE[i % FOLIAGE.length] + '" stroke="#edf0df" stroke-width="1.4"/><path d="M0 -' + (r * .34) + ' L0 -' + (r * .91) + '" stroke="#e9eddf" stroke-width="1.3"/></g>';
      }
      break;
    case 9: // Marigold: dense pompom
      art += petalRing(r, 26, r * .105, r * .61, "#e49a42", "pointed", 0, .98);
      art += petalRing(r * .62, 18, r * .1, r * .4, "#d97732", "round", 12, 1);
      art += centre;
      break;
    case 10: // Camellia: neat overlapping broad petals
      art += petalRing(r, 9, r * .31, r * .73, c1, "round", 10, .96);
      art += petalRing(r * .56, 8, r * .25, r * .55, c2, "round", 32, .98);
      art += petalRing(r * .2, 6, r * .12, r * .31, c3, "round", 0, 1) + centre;
      break;
    case 11: // Lavender: clustered violet florets on a spike
      art += '<path d="M0 ' + (r * .72) + ' Q-' + (r * .16) + ' 0 0 ' + (-r * .87) + '" fill="none" stroke="#71856b" stroke-width="' + (r * .08) + '"/>';
      for (let i = 0; i < 7; i += 1) {
        const yy = r * .48 - i * r * .2;
        art += '<ellipse cx="' + (-r * .18) + '" cy="' + yy + '" rx="' + (r * .19) + '" ry="' + (r * .12) + '" fill="' + (i % 2 ? "#9a79b4" : "#7f659f") + '" transform="rotate(-24 ' + (-r * .18) + ' ' + yy + ')"/>';
        art += '<ellipse cx="' + (r * .18) + '" cy="' + (yy - r * .08) + '" rx="' + (r * .19) + '" ry="' + (r * .12) + '" fill="#b29acb" transform="rotate(24 ' + (r * .18) + ' ' + (yy - r * .08) + ')"/>';
      }
      art += '<path d="M0 ' + (r * .7) + ' Q-' + (r * .3) + ' ' + (r * .45) + ' -' + (r * .62) + ' ' + (r * .39) + ' M0 ' + (r * .54) + ' Q' + (r * .28) + ' ' + (r * .3) + ' ' + (r * .56) + ' ' + (r * .25) + '" stroke="#71856b" stroke-width="2" fill="none"/>';
      break;
    case 13: // Magnolia: large, cup-shaped petals
      art += petalRing(r, 6, r * .29, r * .96, "#fff5e9", "spoon", 0, .98);
      art += petalRing(r * .4, 3, r * .18, r * .63, c2, "pointed", 30, .9) + centre;
      break;
    case 14: // Tulip: cup silhouette
      art += '<path d="M-' + (r * .64) + ' ' + (r * .42) + ' Q-' + (r * .86) + ' ' + (-r * .18) + ' -' + (r * .5) + ' ' + (-r * .83) + ' Q-' + (r * .2) + ' ' + (-r * .43) + ' 0 ' + (-r * .62) + ' Q' + (r * .27) + ' ' + (-r * .99) + ' ' + (r * .58) + ' ' + (-r * .8) + ' Q' + (r * .91) + ' ' + (-r * .12) + ' ' + (r * .62) + ' ' + (r * .42) + ' Q0 ' + (r * .83) + ' -' + (r * .64) + ' ' + (r * .42) + 'Z" fill="' + c1 + '" stroke="#fff8ec" stroke-width="1.7"/><path d="M0 ' + (r * .45) + ' Q0 ' + (r * .9) + ' 0 ' + (r * 1.18) + '" fill="none" stroke="#71856b" stroke-width="2.3"/>';
      break;
    case 15: // Fern & bloom: small star-like florets
      art += petalRing(r, 8, r * .2, r * .72, "#fff2df", "pointed", 0, .94);
      art += petalRing(r * .52, 8, r * .13, r * .46, c2, "pointed", 22, .96) + centre;
      break;
    case 16: // Dainty buds
      for (let i = 0; i < 5; i += 1) {
        const yy = (i - 2) * r * .28;
        art += '<ellipse cx="' + ((i % 2 ? 1 : -1) * r * .2) + '" cy="' + yy + '" rx="' + (r * .18) + '" ry="' + (r * .27) + '" fill="' + c1 + '" stroke="#fff8ee" stroke-width="1.2" transform="rotate(' + (i % 2 ? 28 : -28) + ' ' + ((i % 2 ? 1 : -1) * r * .2) + ' ' + yy + ')"/>';
      }
      art += '<path d="M0 ' + (r * .7) + ' Q' + (r * .18) + ' 0 0 ' + (-r * .8) + '" stroke="#71856b" stroke-width="2" fill="none"/>';
      break;
    case 24: // Night garden: star-shaped moonflowers
      art += petalRing(r, 6, r * .23, r * .95, "#f6f0ff", "pointed", 0, .98);
      art += '<circle cx="0" cy="0" r="' + (r * .18) + '" fill="#d7b36d"/><circle cx="0" cy="0" r="' + (r * .08) + '" fill="#fff7d9"/>';
      break;
    case 25: // Golden botanics: sunflower
      art += petalRing(r, 20, r * .12, r * .82, "#e5b34d", "pointed", 0, 1);
      art += '<circle cx="0" cy="0" r="' + (r * .31) + '" fill="#704b2d" stroke="#f4d18a" stroke-width="2"/>';
      for (let i = 0; i < 18; i += 1) art += '<circle cx="' + (Math.cos(i * 2.4) * r * .2) + '" cy="' + (Math.sin(i * 2.4) * r * .2) + '" r="' + (r * .025) + '" fill="#eac77c"/>';
      break;
    case 29: // Iris: three upright standards and drooping falls
      art += petalRing(r, 3, r * .28, r * .92, "#8c78b4", "pointed", 0, .97);
      art += '<path d="M0 0 C-' + (r * .8) + ' ' + (r * .1) + ' -' + (r * .8) + ' ' + (r * .9) + ' 0 ' + (r * .83) + ' C' + (r * .8) + ' ' + (r * .9) + ' ' + (r * .8) + ' ' + (r * .1) + ' 0 0Z" fill="#b6a1d2" stroke="#fff7ed" stroke-width="1.4"/>';
      break;
    default:
      art += petalRing(r, 8, r * .24, r * .67, c1, "round", seed * 9, .96);
      art += petalRing(r * .5, 6, r * .16, r * .42, c2, "heart", 20, .98) + centre;
      break;
  }
  if ([2, 7, 9, 10, 25].includes(species)) {
    for (let i = 0; i < 8; i += 1) {
      const angle = i * Math.PI / 4;
      art += '<circle cx="' + (Math.cos(angle) * r * .13) + '" cy="' + (Math.sin(angle) * r * .13) + '" r="' + (r * .025) + '" fill="#9b713a"/>';
    }
  }
  art += '<ellipse cx="0" cy="0" rx="' + (r * .065) + '" ry="' + (r * .11) + '" fill="' + palette[2] + '" fill-opacity=".62" stroke="#fff8e9" stroke-width=".7"/>';
  art += '</g>';
  return art;
}
function sprig(x, y, scale, angle, palette, style = 0, flip = 1) {
  const greens = FOLIAGE;
  const leaves = [
    leaf(-15, 75, 0.72, -146, greens[(style + 0) % greens.length]),
    leaf(12, 57, 0.77, -32, greens[(style + 1) % greens.length]),
    leaf(-12, 34, 0.62, -150, greens[(style + 2) % greens.length]),
    leaf(12, 12, 0.59, -35, greens[(style + 3) % greens.length]),
    leaf(-7, -8, 0.5, -145, greens[(style + 1) % greens.length]),
  ];
  const flower = style % 3 === 0
    ? bloom(0, -31, 16, palette, style, style + 1)
    : style % 3 === 1
      ? bloom(0, -31, 13, palette, style, style + 2)
      : `${bloom(-5, -28, 12, palette, style, style + 1)}${bloom(8, -15, 8, palette, style + 2, style + 2)}`;
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale * flip} ${scale})">
    <path d="M0 104 C-18 71 18 39 0 -43" fill="none" stroke="#73856b" stroke-width="2.3" stroke-linecap="round"/>
    ${leaves.join("")}${flower}
  </g>`;
}

function bouquet(x, y, scale, angle, palette, style = 0, mirror = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale * mirror} ${scale})">
    <path d="M0 95 Q-24 47 0 2 M0 95 Q31 53 53 12 M0 95 Q-55 65 -61 24" fill="none" stroke="#73856b" stroke-width="2.6" stroke-linecap="round"/>
    ${leaf(-16, 75, 1, -158, FOLIAGE[(style + 0) % 4])}
    ${leaf(15, 59, .93, -20, FOLIAGE[(style + 1) % 4])}
    ${leaf(-43, 52, .78, -154, FOLIAGE[(style + 2) % 4])}
    ${leaf(37, 34, .76, -28, FOLIAGE[(style + 3) % 4])}
    ${leaf(-11, 27, .7, -145, FOLIAGE[(style + 1) % 4])}
    ${bloom(-2, -3, 25, palette, style, 1)}
    ${bloom(48, 23, 16, palette, style + 1, 2)}
    ${bloom(-55, 27, 15, palette, style + 2, 3)}
    <circle cx="23" cy="0" r="3" fill="${palette[2]}"/><circle cx="-29" cy="9" r="2.5" fill="${palette[5]}"/>
  </g>`;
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
  const small = variant ? 0.82 : 1;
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
      art += bouquet(70, 480, .67 * small, -24, palette, style);
      art += bouquet(730, 690, .67 * small, 24, palette, style + 2, -1);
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
      art += bouquet(60, 460, .68 * small, -8, palette, style);
      art += bouquet(740, 650, .68 * small, 8, palette, style + 2, -1);
      art += tinyBloom(75, 245, 15, palette, style + 1);
      art += tinyBloom(725, 875, 15, palette, style + 3);
      break;
    case 6:
      for (let i = 0; i < 5; i += 1) {
        art += sprig(85 + i * 150, 100, .62 * small, -8 + i * 4, palette, style + i);
        art += sprig(85 + i * 150, 1014, .58 * small, 188 - i * 4, palette, style + i + 1, -1);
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
      art += bouquet(105, 140, .62 * small, -35, palette, style);
      art += bouquet(695, 140, .62 * small, 35, palette, style + 1, -1);
      art += bouquet(105, 1005, .62 * small, 215, palette, style + 2);
      art += bouquet(695, 1005, .62 * small, 145, palette, style + 3, -1);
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
      art += bouquet(90, 105, .6 * small, -30, palette, style + 1);
      art += bouquet(710, 1010, .6 * small, 210, palette, style + 2, -1);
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
