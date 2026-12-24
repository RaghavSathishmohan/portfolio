// Renders the 1200x630 image shown when the site is shared.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const font = readFileSync(`${root}/site/fonts/schibsted-grotesk-latin-wght-normal.woff2`).toString('base64');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>
    @font-face { font-family: SG; src: url(data:font/woff2;base64,${font}); font-weight: 400 900; }
    body { margin: 0; height: 630px; box-sizing: border-box; padding: 80px; background: #f3f6fa; color: #10213d; font-family: SG; display: flex; flex-direction: column; justify-content: space-between; }
    h1 { font-size: 82px; line-height: 1.06; letter-spacing: -0.03em; font-weight: 600; margin: 0; max-width: 960px; }
    p { font-size: 34px; margin: 0; font-weight: 500; }
    div { height: 14px; width: 180px; background: #1c4fc4; border-radius: 7px; }
  </style><div></div><h1>AI and data engineer, interested in private credit</h1><p>Raghav Sathishmohan</p>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${root}/site/social.png` });
} finally {
  await browser.close();
}
