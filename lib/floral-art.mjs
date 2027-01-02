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

function bloom(x, y, radius, palette, style = 0, seed = 0) {
  const petalColors = [palette[5], palette[3], palette[2], "#f8e9dc"];
  const count = style % 4 === 1 ? 12 : style % 4 === 2 ? 10 : style % 4 === 3 ? 5 : 8;
  const petals = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (360 / count) * i + seed * 9;
    const rx = radius * (style % 4 === 1 ? 0.14 : style % 4 === 3 ? 0.23 : 0.2);
    const ry = radius * (style % 4 === 1 ? 0.43 : 0.48);
    const color = petalColors[(i + style + seed) % petalColors.length];
    petals.push(`<ellipse cx="${x}" cy="${y - radius * 0.43}" rx="${rx}" ry="${ry}" fill="${color}" stroke="#fff9ed" stroke-opacity=".7" stroke-width="1.2" transform="rotate(${angle} ${x} ${y})"/>`);
  }
  const inner = style % 4 === 0
    ? `<path d="M${x - radius * .2} ${y} Q${x - radius * .04} ${y - radius * .25} ${x + radius * .18} ${y - radius * .06} Q${x + radius * .03} ${y + radius * .2} ${x - radius * .2} ${y}Z" fill="${palette[2]}" opacity=".85"/>`
    : "";
  return `<g>${petals.join("")}<circle cx="${x}" cy="${y}" r="${radius * .2}" fill="${palette[2]}" stroke="#fff8e9" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="${radius * .075}" fill="#fff5dc"/>${inner}</g>`;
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
  const style = (number - 1) % 4;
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
