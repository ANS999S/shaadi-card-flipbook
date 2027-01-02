import { bouquet, bloom, leaf, sprig } from "./floral-art.mjs";

const GOLD = "#b28a49";

/**
 * Premium botanical frame for the featured Peony Crest card.
 * The layout is generated from the same layered petal/leaf engine as the
 * collection so the cover stays sharp in previews, PNG exports and print.
 */
export function premiumCoverDecor(palette) {
  const p = Array.isArray(palette)
    ? palette
    : ["#fff8e9", "#f6e8ce", "#bd8b36", "#801e36", "#492b2b", "#dfc18a"];

  const gold = p[2] || GOLD;
  const flowers = [
    bouquet(62, 132, 0.94, -18, p, 0),
    bouquet(738, 132, 0.94, 18, p, 2, -1),
    bouquet(68, 1000, 0.88, 198, p, 1),
    bouquet(732, 1000, 0.88, 162, p, 3, -1),
    sprig(42, 354, 0.94, -8, p, 4),
    sprig(758, 766, 0.94, 188, p, 5, -1),
    bloom(122, 318, 21, p, 6, 11),
    bloom(678, 802, 22, p, 7, 12),
    bloom(55, 650, 16, p, 8, 13),
    bloom(745, 460, 16, p, 9, 14)
  ].join("");

  const leaves = [
    leaf(168, 238, 0.72, -28, "#6c866b"),
    leaf(626, 240, 0.72, 28, "#6c866b"),
    leaf(172, 866, 0.76, 35, "#6c866b"),
    leaf(628, 862, 0.76, -35, "#6c866b")
  ].join("");

  return `<g class="premium-botanical-cover" pointer-events="none">
    <defs>
      <linearGradient id="premium-gold-line" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f0dfb8"/>
        <stop offset=".48" stop-color="${gold}"/>
        <stop offset="1" stop-color="#f5e6c6"/>
      </linearGradient>
      <radialGradient id="premium-paper-wash" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${p[5] || "#dfc18a"}" stop-opacity=".18"/>
        <stop offset="1" stop-color="${p[0] || "#fff8e9"}" stop-opacity="0"/>
      </radialGradient>
      <filter id="premium-softwash" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3"/>
      </filter>
    </defs>

    <ellipse cx="93" cy="170" rx="118" ry="148" fill="url(#premium-paper-wash)"/>
    <ellipse cx="707" cy="170" rx="118" ry="148" fill="url(#premium-paper-wash)"/>
    <ellipse cx="94" cy="950" rx="126" ry="142" fill="url(#premium-paper-wash)"/>
    <ellipse cx="706" cy="950" rx="126" ry="142" fill="url(#premium-paper-wash)"/>

    <g fill="none" stroke="url(#premium-gold-line)" stroke-width="2.2" stroke-linecap="round" opacity=".8">
      <path d="M30 90 C135 130 158 224 220 296"/>
      <path d="M770 90 C665 130 642 224 580 296"/>
      <path d="M30 1030 C135 990 158 896 220 824"/>
      <path d="M770 1030 C665 990 642 896 580 824"/>
      <path d="M52 286 Q88 340 66 410"/>
      <path d="M748 710 Q712 780 734 850"/>
    </g>

    <g opacity=".24" filter="url(#premium-softwash)">
      <ellipse cx="120" cy="126" rx="76" ry="58" fill="${p[5] || "#dfc18a"}"/>
      <ellipse cx="680" cy="126" rx="76" ry="58" fill="${p[5] || "#dfc18a"}"/>
      <ellipse cx="120" cy="994" rx="78" ry="60" fill="${p[5] || "#dfc18a"}"/>
      <ellipse cx="680" cy="994" rx="78" ry="60" fill="${p[5] || "#dfc18a"}"/>
    </g>

    ${flowers}
    ${leaves}

    <g fill="${gold}" opacity=".82">
      <circle cx="170" cy="306" r="3.2"/><circle cx="195" cy="335" r="2.3"/>
      <circle cx="630" cy="306" r="3.2"/><circle cx="605" cy="335" r="2.3"/>
      <circle cx="170" cy="814" r="3.2"/><circle cx="195" cy="785" r="2.3"/>
      <circle cx="630" cy="814" r="3.2"/><circle cx="605" cy="785" r="2.3"/>
      <circle cx="50" cy="520" r="2.5"/><circle cx="750" cy="600" r="2.5"/>
    </g>
  </g>`;
}
