#!/usr/bin/env node
/**
 * Generates branded 1200x630 PNG Open Graph social preview images for every
 * public static & localized route using Chromium + canonical Ozeonix tokens.
 *
 * Usage: node scripts/generate-og-images.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { PAGE_SOCIAL_REGISTRY } from "../src/config/social-metadata.ts";

const OUT_DIR = path.join(process.cwd(), "public", "assets", "og");
const LOGO_PATH = path.join(process.cwd(), "public", "assets", "ozeonix-infinity-nav-logo.png");

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildCardHtml(entry, logoDataUri) {
  const headlineSize = entry.headline.length > 52 ? "44px" : "50px";
  const highlightsHtml = entry.highlights
    .map((h) => `<span class="chip">${escapeHtml(h)}</span>`)
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    background: #111827;
    color: #f9fafb;
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 58px 72px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background:
      linear-gradient(135deg, #111827 0%, #161f30 55%, #1f2937 100%);
  }
  .decor-top-right {
    position: absolute;
    top: -110px;
    right: -110px;
    width: 340px;
    height: 340px;
    border-radius: 999px;
    border: 42px solid rgba(234, 88, 12, 0.14);
    pointer-events: none;
  }
  .decor-bottom-left {
    position: absolute;
    bottom: -140px;
    left: -120px;
    width: 320px;
    height: 320px;
    border-radius: 999px;
    border: 36px solid rgba(37, 99, 235, 0.14);
    pointer-events: none;
  }
  .top-bar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 8px;
    background: linear-gradient(90deg, #ea580c 0%, #f97316 70%, #2563eb 100%);
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
  .brand-pill {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    background: #ffffff;
    border-radius: 14px;
    padding: 10px 18px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
  }
  .brand-pill img {
    height: 36px;
    width: auto;
    display: block;
  }
  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 18px;
    border-radius: 999px;
    background: rgba(234, 88, 12, 0.16);
    border: 1px solid rgba(249, 115, 22, 0.45);
    color: #ffedd5;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    background: #f97316;
  }
  .body {
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: 980px;
  }
  h1 {
    font-size: ${headlineSize};
    line-height: 1.12;
    font-weight: 800;
    letter-spacing: -0.025em;
    color: #ffffff;
  }
  .tagline {
    font-size: 24px;
    line-height: 1.42;
    font-weight: 400;
    color: #d1d5db;
    max-width: 920px;
  }
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding-top: 22px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
  }
  .chips {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .chip {
    padding: 8px 16px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #f3f4f6;
    font-size: 17px;
    font-weight: 600;
  }
  .url-badge {
    font-size: 19px;
    font-weight: 700;
    color: #fb923c;
    letter-spacing: 0.01em;
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="top-bar"></div>
    <div class="decor-top-right"></div>
    <div class="decor-bottom-left"></div>
    <div class="header">
      <div class="brand-pill">
        <img src="${logoDataUri}" alt="Ozeonix Infinity" />
      </div>
      <div class="eyebrow">
        <span class="dot"></span>
        <span>${escapeHtml(entry.eyebrow)}</span>
      </div>
    </div>
    <div class="body">
      <h1>${escapeHtml(entry.headline)}</h1>
      <p class="tagline">${escapeHtml(entry.tagline)}</p>
    </div>
    <div class="footer">
      <div class="chips">${highlightsHtml}</div>
      <div class="url-badge">${escapeHtml(entry.accentLabel)}</div>
    </div>
  </div>
</body>
</html>`;
}

await fs.promises.mkdir(OUT_DIR, { recursive: true });
const logoBuf = await fs.promises.readFile(LOGO_PATH);
const logoDataUri = `data:image/png;base64,${logoBuf.toString("base64")}`;

const candidatePaths = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];
try {
  candidatePaths.push(chromium.executablePath());
} catch {
  // Ignore missing playwright cache path
}
const executablePath = candidatePaths.find((p) => p && fs.existsSync(p));
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  headless: true,
  args: ["--headless=new", "--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
});

try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });

  const entries = Object.values(PAGE_SOCIAL_REGISTRY);
  for (const entry of entries) {
    const html = buildCardHtml(entry, logoDataUri);
    await page.setContent(html, { waitUntil: "load" });
    const outPath = path.join(OUT_DIR, entry.imageFile);
    await page.screenshot({ path: outPath, type: "png" });
    const stat = await fs.promises.stat(outPath);
    console.log(`Generated ${entry.imageFile} (${(stat.size / 1024).toFixed(1)} KB)`);
  }

  try {
    execFileSync(
      "python3",
      [
        "-c",
        `import glob
from PIL import Image
for p in sorted(glob.glob("${OUT_DIR}/*.png")):
    with Image.open(p) as im:
        im.convert("RGBA").quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(p, optimize=True)`,
      ],
      { stdio: "inherit" },
    );
    console.log("Optimized all OG PNGs cleanly for fast social crawler delivery.");
  } catch {
    console.warn("Pillow optimizer unavailable; kept raw Chromium PNG outputs.");
  }
} finally {
  await browser.close();
}
