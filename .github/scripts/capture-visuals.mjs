import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const baseUrl = "http://127.0.0.1:8000";
const output = "assets/screenshots";
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
try {
  const response = await page.goto(baseUrl, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error(`Portfolio returned HTTP ${response?.status()}`);
  await page.locator(".hero").waitFor();
  await page.screenshot({ path: `${output}/portfolio-homepage.png`, fullPage: true });

  await page.locator("#work").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${output}/portfolio-selected-work.png`, fullPage: false });
} finally {
  await browser.close();
}
