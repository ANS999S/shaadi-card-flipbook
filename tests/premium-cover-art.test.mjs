import test from "node:test";
import assert from "node:assert/strict";
import { premiumCoverDecor } from "../lib/premium-cover-art.mjs";

const palettes = [
  ["#fff8e9", "#f6e8ce", "#bd8b36", "#801e36", "#492b2b", "#dfc18a"],
  ["#fff4f5", "#f8e1e7", "#bf7890", "#913b59", "#563540", "#e7b4c1"],
  ["#f3f7ed", "#e5eddc", "#9b874c", "#245c4a", "#27483e", "#b9cba9"],
  ["#252329", "#383039", "#d7b36d", "#8e3045", "#fff1d5", "#74505a"]
];

test("premium Peony Crest uses the layered botanical renderer", () => {
  const svg = premiumCoverDecor(palettes[0]);
  assert.match(svg, /premium-botanical-cover/);
  assert.match(svg, /premium-gold-line/);
  assert.match(svg, /<radialGradient/);
  assert.ok((svg.match(/<path/g) || []).length > 40);
  assert.ok((svg.match(/<circle/g) || []).length > 20);
  assert.doesNotMatch(svg, /<text|<image|<img|<foreignObject|https?:/i);
});

test("premium cover has distinct palette variants and an open editable centre", () => {
  const outputs = palettes.map(premiumCoverDecor);
  assert.equal(new Set(outputs).size, palettes.length);
  for (const svg of outputs) {
    assert.match(svg, /premium-paper-wash/);
    assert.ok((svg.match(/<g transform=/g) || []).length > 20);
    assert.doesNotMatch(svg, /data:image|<image|<img|<video/i);
  }
});
