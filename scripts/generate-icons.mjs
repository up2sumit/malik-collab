/**
 * Renders src/app/icon.svg into the raster icons browsers and phones still ask for:
 *   src/app/favicon.ico      16, 32 and 48 px PNG entries
 *   src/app/apple-icon.png   180 px, full-bleed square (iOS rounds the corners itself)
 *
 * Run after editing icon.svg:  npm run icons
 */
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appDir = path.join(root, "src", "app");
const ICO_SIZES = [16, 32, 48];
const APPLE_SIZE = 180;

const source = await readFile(path.join(appDir, "icon.svg"), "utf8");
if (!source.includes('rx="14"')) {
  throw new Error('icon.svg no longer contains rx="14"; update scripts/generate-icons.mjs to match.');
}
const fullBleed = source.replace('rx="14"', 'rx="0"');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  /** Render SVG markup to a PNG buffer of exactly size x size, transparent outside the shape. */
  async function render(svg, size) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
    );
    return page.screenshot({ type: "png", omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  }

  const entries = [];
  for (const size of ICO_SIZES) entries.push({ size, png: await render(source, size) });
  const apple = await render(fullBleed, APPLE_SIZE);

  // ICO container with PNG-compressed entries (supported by every current browser).
  const headerBytes = 6 + 16 * entries.length;
  const header = Buffer.alloc(headerBytes);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(entries.length, 4);
  let offset = headerBytes;
  entries.forEach(({ size, png }, index) => {
    const at = 6 + index * 16;
    header.writeUInt8(size, at); // width
    header.writeUInt8(size, at + 1); // height
    header.writeUInt8(0, at + 2); // palette colours
    header.writeUInt8(0, at + 3); // reserved
    header.writeUInt16LE(1, at + 4); // colour planes
    header.writeUInt16LE(32, at + 6); // bits per pixel
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });

  await writeFile(path.join(appDir, "favicon.ico"), Buffer.concat([header, ...entries.map((e) => e.png)]));
  await writeFile(path.join(appDir, "apple-icon.png"), apple);
  console.log(`Wrote favicon.ico (${ICO_SIZES.join(", ")} px) and apple-icon.png (${APPLE_SIZE} px) to src/app/`);
} finally {
  await browser.close();
}
