// Prints resume/resume.html to PDF. RESUME_PHONE adds a phone number, and is refused
// inside this public repo: RESUME_OUT must then point somewhere else.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const phone = process.env.RESUME_PHONE;
const out = resolve(process.env.RESUME_OUT ?? `${root}/site/raghav-sathishmohan-resume.pdf`);
if (phone && out.startsWith(`${root}/`)) throw new Error('Set RESUME_OUT outside this repo when RESUME_PHONE is used.');

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(`${root}/resume/resume.html`).href);
  if (phone) await page.locator('#phone').evaluate((el, value) => { el.textContent = ` | ${value}`; }, phone);
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true, tagged: true });
  console.log(`Wrote ${out}`);
} finally {
  await browser.close();
}
