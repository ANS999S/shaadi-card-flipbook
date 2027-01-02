import test from "node:test";
import assert from "node:assert/strict";
import { STYLE_NAMES, floralDecor } from "../lib/floral-art.mjs";

const palettes = [
  ["#fff8e9", "#f6e8ce", "#bd8b36", "#801e36", "#492b2b", "#dfc18a"],
  ["#fff4f5", "#f8e1e7", "#bf7890", "#913b59", "#563540", "#e7b4c1"],
  ["#f3f7ed", "#e5eddc", "#9b874c", "#245c4a", "#27483e", "#b9cba9"],
  ["#f1f3fa", "#e1e7f4", "#b4a9cf", "#4d527e", "#34374f", "#c5bfdc"],
  ["#fff1e6", "#f4dfca", "#c18a59", "#984f38", "#593d32", "#e0b28a"],
  ["#f8f6f1", "#e9e5da", "#a9a078", "#56644a", "#41483b", "#c5c6a2"],
  ["#f7f0fb", "#eaddf4", "#9e79b5", "#714f91", "#453652", "#d0bce4"],
  ["#f0f8fc", "#dcecf4", "#79a8be", "#32657c", "#2d4958", "#b9d5e1"],
  ["#fff9ed", "#f0e7d8", "#a98b55", "#6c6048", "#454238", "#d7c7a6"],
  ["#fff2ea", "#f4d9ce", "#ce9671", "#a6493e", "#613a34", "#e5b39f"],
];

test("the collection has 30 named botanical art styles", () => {
  assert.equal(STYLE_NAMES.length, 30);
  assert.equal(new Set(STYLE_NAMES).size, 30);
});

test("all 30 templates render distinct flower-and-foliage artwork", () => {
  const renders = [];
  for (let i = 0; i < 30; i += 1) {
    const svg = floralDecor({ n: i + 1, floralStyle: i }, palettes[i % palettes.length]);
    assert.match(svg, /botanical-ornament/);
    assert.match(svg, /<path/);
    assert.match(svg, /<ellipse/);
    assert.match(svg, /<circle/);
    assert.doesNotMatch(svg, /<image|<img|https?:\/\//i);
    renders.push(svg);
  }
  assert.equal(new Set(renders).size, 30);
});

test("the floral artwork uses no external image, human or animal assets", () => {
  for (let i = 0; i < 30; i += 1) {
    const svg = floralDecor({ n: i + 1, floralStyle: i }, palettes[i % palettes.length]);
    assert.doesNotMatch(svg, /<image|<img|<video|<foreignObject/i);
    assert.doesNotMatch(svg, /data:image|https?:\/\//i);
  }
});
