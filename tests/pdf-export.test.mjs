import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(resolve(root, path), "utf8");

test("PDF workflow uses the current browser-rendered invitation set", () => {
  const workflow = read(".github/workflows/build-android-apk.yml");
  const renderer = read("scripts/create_pdf.mjs");
  const app = read("android/app/src/main/assets/index.html");

  assert.match(workflow, /playwright@1\.55\.0/);
  assert.match(workflow, /playwright install --with-deps chromium/);
  assert.match(workflow, /node scripts\/create_pdf\.mjs/);
  assert.doesNotMatch(workflow, /scripts\/create_pdf\.py/);

  assert.match(renderer, /#designs \[data-open\]/);
  assert.match(renderer, /#print-set/);
  assert.match(renderer, /\.sleeve-sheet svg/);
  assert.match(renderer, /\.card-sheet svg/);
  assert.match(renderer, /Shaadi-Card-Invitation\.pdf/);
  assert.match(app, /function openPrintStudio\(\)/);
  assert.match(app, /Outer sleeve/);
  assert.match(app, /Wedding events/);
  assert.match(app, /Closing page/);
  assert.match(workflow, /runs-on: ubuntu-24\\.04/);
  assert.match(workflow, /name: Shaadi-Card-Studio-release-apk/);
  assert.match(workflow, /name: Shaadi-Card-Invitation-PDF/);
});
