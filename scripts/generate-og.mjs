/**
 * Renders the social share image (Open Graph + Twitter) to
 * src/app/opengraph-image.png and src/app/twitter-image.png.
 *
 * Run after changing the logo, name, tagline or hero copy:
 *   npm run og
 *
 * Copy comes from src/lib/site.ts, content.ts and sports.ts; the mark comes from
 * docs/brand/logo-mark.svg; fonts are the site's own woff2 files. No network.
 */
import { chromium } from "@playwright/test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { hero } from "../src/lib/content.ts";
import { site } from "../src/lib/site.ts";
import { sports } from "../src/lib/sports.ts";

const WIDTH = 1200;
const HEIGHT = 630;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fileUrl = (...segments) => pathToFileURL(path.join(root, ...segments)).href;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const sportList = sports
  .slice(0, 5)
  .map((sport) => escapeHtml(sport.name))
  .join("  ·  ");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: "Manrope"; src: url("${fileUrl("src/fonts/manrope-latin-wght-normal.woff2")}") format("woff2"); font-weight: 200 800; }
  @font-face { font-family: "Instrument Serif"; src: url("${fileUrl("src/fonts/instrument-serif-latin-400-italic.woff2")}") format("woff2"); font-style: italic; font-weight: 400; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body { position: relative; background: #F7F1E8; color: #232B27; font-family: "Manrope", sans-serif; }
  .mark { position: absolute; right: 96px; top: 115px; height: 400px; }
  .brand { position: absolute; left: 76px; top: 68px; display: flex; align-items: center; gap: 14px; font-weight: 800; font-size: 28px; letter-spacing: -0.02em; color: #2D493C; }
  .brand img { height: 40px; }
  h1 { position: absolute; left: 76px; top: 212px; width: 680px; font-weight: 800; font-size: 68px; line-height: 1.04; letter-spacing: -0.035em; color: #223A2F; }
  h1 em { font-family: "Instrument Serif", serif; font-style: italic; font-weight: 400; font-size: 1.12em; letter-spacing: -0.01em; color: #A64E30; }
  .tagline { position: absolute; left: 76px; top: 424px; font-weight: 500; font-size: 26px; color: #5B655D; }
  .sports { position: absolute; left: 76px; bottom: 62px; font-weight: 700; font-size: 17px; letter-spacing: 0.16em; text-transform: uppercase; color: #2D493C; }
</style>
</head>
<body>
  <img class="mark" src="${fileUrl("docs/brand/logo-mark.svg")}" alt="">
  <div class="brand"><img src="${fileUrl("docs/brand/logo-mark.svg")}" alt="">${escapeHtml(site.name)}</div>
  <h1>${escapeHtml(hero.titleLines[0])}<br>${escapeHtml(hero.titleLines[1])} <em>${escapeHtml(hero.titleEmphasis)}</em></h1>
  <p class="tagline">${escapeHtml(site.tagline)}</p>
  <p class="sports">${sportList}</p>
</body>
</html>`;

// Chromium refuses file:// subresources (fonts, SVG) on pages loaded from about:blank,
// so the document itself must be a file:// URL too.
const workDir = await mkdtemp(path.join(os.tmpdir(), "og-"));
const pagePath = path.join(workDir, "share.html");
await writeFile(pagePath, html, "utf8");

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error));
  await page.goto(pathToFileURL(pagePath).href, { waitUntil: "load" });
  const fontsReady = await page.evaluate(async () => {
    await document.fonts.ready;
    return ["800 20px Manrope", "italic 400 20px 'Instrument Serif'"].every((f) => document.fonts.check(f));
  });
  const imagesReady = await page.evaluate(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0));
  if (!fontsReady || !imagesReady || pageErrors.length > 0) {
    throw new Error(`Render inputs failed to load (fonts: ${fontsReady}, images: ${imagesReady}, errors: ${pageErrors.length})`);
  }
  const png = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } });

  const appDir = path.join(root, "src", "app");
  await mkdir(appDir, { recursive: true });
  const alt = `${site.name}: ${site.tagline}. ${hero.titleLines.join(" ")} ${hero.titleEmphasis}.`;
  await Promise.all([
    writeFile(path.join(appDir, "opengraph-image.png"), png),
    writeFile(path.join(appDir, "twitter-image.png"), png),
    writeFile(path.join(appDir, "opengraph-image.alt.txt"), alt),
    writeFile(path.join(appDir, "twitter-image.alt.txt"), alt),
  ]);
  console.log(`Wrote ${WIDTH}x${HEIGHT} share image (${png.length} bytes) to src/app/`);
} finally {
  await browser.close();
  await rm(workDir, { recursive: true, force: true });
}
