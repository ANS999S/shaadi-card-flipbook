import test from "node:test";
import assert from "node:assert/strict";
import { premiumCoverDecor } from "../lib/premium-cover-art.mjs";

const palette=["#fff8e9","#f6e8ce","#bd8b36","#801e36","#492b2b","#dfc18a"];

test("premium Peony Crest art is an original, self-contained botanical SVG layer", () => {
  const svg=premiumCoverDecor(palette);
  assert.match(svg,/premium-botanical-cover/);
  assert.match(svg,/<radialGradient/);
  assert.match(svg,/<ellipse/);
  assert.match(svg,/<path/);
  assert.doesNotMatch(svg,/<text|<image|<img|https?:\\/\\//i);
});

test("premium cover has dense flowers and leaves while leaving the center open", () => {
  const svg=premiumCoverDecor(palette);
  assert.ok((svg.match(/<ellipse/g)||[]).length>=24);
  assert.ok((svg.match(/premium-leaf/g)||[]).length>=3);
  assert.doesNotMatch(svg,/x="400" y="|text/);
});
