import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assetRoot = resolve(projectRoot, "android/app/src/main/assets");
const outputDir = resolve(projectRoot, "dist");
const outputFile = resolve(outputDir, "Shaadi-Card-Invitation.pdf");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json; charset=utf-8"
};

const server = createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
    const relativePath = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, "") || "index.html";
    const filePath = resolve(assetRoot, relativePath);
    if (filePath !== assetRoot && !filePath.startsWith(assetRoot + sep)) {
      response.writeHead(403).end("Forbidden");
      return;
    }
    const body = await readFile(filePath);
    response.writeHead(200, {
      "content-type": mimeTypes[extname(filePath).toLowerCase()] ?? "application/octet-stream",
      "content-length": body.length,
      "cache-control": "no-store"
    });
    response.end(body);
  } catch (error) {
    response.writeHead(error?.code === "ENOENT" ? 404 : 500).end("Asset unavailable");
  }
});

let browser;
await new Promise((resolveListen, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolveListen);
});

try {
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not start local invitation preview server.");

  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto(`http://127.0.0.1:${address.port}/index.html`, { waitUntil: "networkidle" });
  await page.locator("#designs [data-open]").first().click();
  await page.locator("#print-set").waitFor({ state: "visible" });

  const popupPromise = page.waitForEvent("popup");
  await page.locator("#print-set").click();
  const printPage = await popupPromise;

  await printPage.waitForFunction(() => {
    const sheets = [...document.querySelectorAll(".sheet")];
    return sheets.length === 4 && sheets.every(sheet => sheet.querySelector("svg"));
  }, null, { timeout: 15000 });

  const counts = await printPage.evaluate(() => ({
    total: document.querySelectorAll(".sheet").length,
    sleeve: document.querySelectorAll(".sleeve-sheet svg").length,
    card: document.querySelectorAll(".card-sheet svg").length
  }));
  if (counts.total !== 4 || counts.sleeve !== 1 || counts.card !== 3) {
    throw new Error(`Expected one sleeve and three card sheets; got ${JSON.stringify(counts)}.`);
  }
  if (pageErrors.length) {
    throw new Error(`Invitation preview reported a JavaScript error: ${pageErrors.join("; ")}`);
  }

  await printPage.evaluate(() => document.fonts.ready.then(() => true));
  await (await import("node:fs/promises")).mkdir(outputDir, { recursive: true });
  await printPage.pdf({
    path: outputFile,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true
  });

  const pdfInfo = await stat(outputFile);
  const pdfBytes = await readFile(outputFile);
  if (pdfInfo.size < 10000 || pdfBytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw new Error("The generated invitation PDF is empty or invalid.");
  }

  console.log(`Created ${outputFile} (${pdfInfo.size} bytes; 4 A4 pages: 1 sleeve + 3 invitation pages).`);
} finally {
  if (browser) await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
