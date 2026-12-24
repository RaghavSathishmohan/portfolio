import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/athena/', '/agentdesk/', '/404.html'];
const WIDTHS = [320, 768, 1024, 1440];
const RESUME = 'site/raghav-sathishmohan-resume.pdf';
const REMOVED = /career-ops/i;

for (const path of PAGES) {
  test(`${path} has a title, a description, one h1 and no removed projects`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(/Raghav Sathishmohan/);
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /.{40,}/);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.content()).not.toMatch(REMOVED);
  });

  test(`${path} passes the accessibility scan`, async ({ page }) => {
    await page.goto(path);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  for (const width of WIDTHS) {
    test(`${path} does not scroll sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test(`${path} loads nothing from other sites and its internal links work`, async ({ page, request }) => {
    const outside: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4173')) outside.push(r.url()); });
    await page.goto(path);
    expect(outside).toEqual([]);
    const links = await page.locator('a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    for (const url of new Set(links.filter((l) => l.startsWith('http://localhost:4173')))) {
      expect((await request.get(url)).status(), url).toBe(200);
      const hash = new URL(url).hash;
      if (hash) {
        await page.goto(url);
        await expect(page.locator(hash)).toHaveCount(1);
      }
    }
  });
}

test('flow steps work from the keyboard', async ({ page }) => {
  await page.goto('/');
  const gate = page.getByRole('button', { name: 'Human approval' });
  await gate.focus();
  await page.keyboard.press('Enter');
  await expect(gate).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.flow-note')).toContainText('passkey');
  await page.getByRole('button', { name: 'Audit log' }).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.flow-note')).toContainText('recorded');
  await expect(page.locator('.flow button[aria-pressed=true]')).toHaveCount(1);
});

test('all five explanations are readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.flow li p')).toHaveCount(5);
  for (const p of await page.locator('.flow li p').all()) await expect(p).toBeVisible();
  await context.close();
});

test('earlier projects are marked as no longer active', async ({ page }) => {
  await page.goto('/');
  const earlier = page.locator('#earlier');
  await expect(earlier).toContainText('no longer active');
  await expect(earlier.getByRole('heading', { name: 'StorePilot' })).toBeVisible();
  await expect(earlier.getByRole('heading', { name: 'LeadFast' })).toBeVisible();
});

test('the first Tab reaches a skip link', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveText('Skip to content');
});

test('the public résumé is one page of selectable text without a phone number', () => {
  const text = execFileSync('pdftotext', ['-layout', RESUME, '-']).toString();
  const info = execFileSync('pdfinfo', [RESUME]).toString();
  expect(info).toMatch(/Pages:\s+1\n/);
  expect(text).toContain('private credit');
  expect(text).toContain('Google Data Analytics');
  expect(text).not.toMatch(/\(?\d{3}\)?[ -]+\d{3}-\d{4}/);
  expect(text).not.toMatch(REMOVED);
});

test('pages contain no inline scripts or styles, which the security policy would block', () => {
  for (const f of ['index.html', 'athena/index.html', 'agentdesk/index.html', '404.html']) {
    expect(readFileSync(`site/${f}`, 'utf8')).not.toMatch(/<style|style="|<script(?![^>]*src=)| on\w+="/);
  }
});
