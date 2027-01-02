import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");

test("Android embeds the exact current web studio entry and floral renderer", () => {
  assert.equal(
    read("android/app/src/main/assets/index.html"),
    read("index.html"),
    "the Android app must render the same UI and editor as the web release"
  );
  assert.equal(
    read("android/app/src/main/assets/lib/floral-art.mjs"),
    read("lib/floral-art.mjs")
  );
  assert.equal(
    read("android/app/src/main/assets/lib/premium-cover-art.mjs"),
    read("lib/premium-cover-art.mjs")
  );
});

test("Android native bridge covers the editor's phone-specific actions", () => {
  const java = read("android/app/src/main/java/com/ans999s/shaadicard/MainActivity.java");
  for (const feature of [
    "WebViewAssetLoader",
    "publicAppUrl()",
    "saveFile(String name",
    "shareFile(String name",
    "shareText(String value)",
    "copyText(String value)",
    "printHtml(String base64Html)",
    "onShowFileChooser",
    "ACTION_CREATE_DOCUMENT",
    "FileProvider.getUriForFile",
    "PrintManager",
    "text/javascript"
  ]) {
    assert.ok(java.includes(feature), "Android bridge is missing: " + feature);
  }
});

test("Android version and secure file-provider configuration are wired", () => {
  const gradle = read("android/app/build.gradle");
  const manifest = read("android/app/src/main/AndroidManifest.xml");
  const paths = read("android/app/src/main/res/xml/provider_paths.xml");
  assert.match(gradle, /versionCode 6/);
  assert.match(gradle, /versionName '1\.5\.0'/);
  assert.match(gradle, /androidx\.webkit:webkit:1\.14\.0/);
  assert.match(manifest, /androidx\.core\.content\.FileProvider/);
  assert.match(manifest, /\$\{applicationId\}\.fileprovider/);
  assert.match(paths, /cache-path name="shared_invitation_files" path="shared\/" /);
});
