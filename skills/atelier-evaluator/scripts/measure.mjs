#!/usr/bin/env node
// Measures what a number can settle about a page, per route and viewport:
// horizontal overflow, cumulative layout shift, console errors, the empty
// share of each screen, blocks cut by a screen edge and small tap targets.
// Usage: node measure.mjs --base URL --routes routes.json [--viewports WxH,...]
//        [--out DIR] [--ready SELECTOR] [--header SELECTOR] [--blocks SELECTOR]
//        [--channel chrome|msedge] [--previous DIR]
// --previous DIR: the last round's output folder; screenshots identical to
// that round's (same pixels) are marked unchanged in measure.json and the table.

import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, value, index, all) => {
    if (value.startsWith('--')) pairs.push([value.slice(2), all[index + 1] ?? 'true']);
    return pairs;
  }, []),
);

if (!args.base || !args.routes) {
  console.error('Usage: node measure.mjs --base URL --routes routes.json [--viewports 1440x900,390x844] [--out DIR]');
  process.exit(2);
}

const base = args.base.replace(/\/$/, '');
const previous = new Map();
if (args.previous) {
  const file = join(args.previous, 'measure.json');
  if (!existsSync(file)) { console.error(`--previous: ${file} not found`); process.exit(2); }
  for (const entry of JSON.parse(readFileSync(file, 'utf8')).results) {
    if (entry.hash) previous.set(`${entry.route}@${entry.viewport}`, entry.hash);
  }
}
const routes = JSON.parse(readFileSync(args.routes, 'utf8'));
const viewports = (args.viewports ?? '1440x900,820x1180,390x844').split(',').map((size) => {
  const [width, height] = size.split('x').map(Number);
  return { width, height };
});
const out = args.out ?? 'measure-out';
const ready = args.ready;
const headerSelector = args.header ?? 'header';
const blockSelector = args.blocks ?? 'h1,h2,h3,section,article,table,figure,[data-block]';
// CLS is "good" up to 0.1 included (web.dev). Taps: 24 px is the WCAG 2.2
// AA minimum (2.5.8), 44 px the size the house asks for (2.5.5, AAA).
const limits = { cls: 0.1, empty: 0.35, tap: 44, tapMinimum: 24 };

mkdirSync(out, { recursive: true });

const inPage = ({ headerSelector, blockSelector, tapMin, tapMinimum }) => {
  const header = document.querySelector(headerSelector);
  const headerStyle = header ? getComputedStyle(header).position : '';
  const headerHeight = header && (headerStyle === 'sticky' || headerStyle === 'fixed')
    ? Math.round(header.getBoundingClientRect().height)
    : 0;
  const viewHeight = window.innerHeight;
  const screenHeight = viewHeight - headerHeight;
  const documentHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  const visible = (element) => {
    const style = getComputedStyle(element);
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  const covered = new Uint8Array(documentHeight + 1);
  const mark = (rect) => {
    const top = Math.max(0, Math.floor(rect.top + window.scrollY));
    const bottom = Math.min(documentHeight, Math.ceil(rect.bottom + window.scrollY));
    for (let y = top; y < bottom; y += 1) covered[y] = 1;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent.trim() || !node.parentElement || !visible(node.parentElement)) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) mark(rect);
  }
  for (const element of document.querySelectorAll('img,svg,canvas,video,input,select,textarea,button,iframe')) {
    if (visible(element)) mark(element.getBoundingClientRect());
  }

  const screens = [];
  for (let top = headerHeight; top < documentHeight; top += screenHeight) {
    const bottom = Math.min(documentHeight, top + screenHeight);
    let empty = 0;
    let run = 0;
    for (let y = top; y < bottom; y += 1) {
      if (covered[y]) {
        if (run >= 32) empty += run;
        run = 0;
      } else {
        run += 1;
      }
    }
    if (run >= 32) empty += run;
    screens.push({ top, bottom, empty: Number((empty / Math.max(1, bottom - top)).toFixed(3)) });
  }

  const label = (element) => {
    const text = (element.getAttribute('aria-label') || element.textContent || '').trim().replace(/\s+/g, ' ');
    return `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''} ${text.slice(0, 50)}`.trim();
  };
  const cut = [];
  for (const element of document.querySelectorAll(blockSelector)) {
    if (!visible(element) || (header && header.contains(element))) continue;
    const rect = element.getBoundingClientRect();
    if (rect.height >= screenHeight) continue;
    const top = rect.top + window.scrollY;
    const bottom = rect.bottom + window.scrollY;
    for (const [index, screen] of screens.entries()) {
      if (screen.bottom >= documentHeight) continue;
      if (top < screen.bottom - 2 && bottom > screen.bottom + 2) {
        cut.push({ screen: index + 1, block: label(element), heading: /^h[1-6]$/i.test(element.tagName) });
      }
    }
  }

  const smallTargets = [];
  const tinyTargets = [];
  if (window.innerWidth < 768) {
    for (const element of document.querySelectorAll('a[href],button,input,select,textarea,[role="button"],[role="tab"],[role="menuitem"]')) {
      if (!visible(element)) continue;
      const rect = element.getBoundingClientRect();
      const inline = element.tagName === 'A' && getComputedStyle(element).display === 'inline';
      if (!inline && (rect.width < tapMin || rect.height < tapMin)) {
        const target = `${label(element)} ${Math.round(rect.width)}×${Math.round(rect.height)}`;
        smallTargets.push(target);
        // Under 24 px: an AA failure unless spaced (24 px circle) or essential; the judge checks.
        if (rect.width < tapMinimum || rect.height < tapMinimum) tinyTargets.push(target);
      }
    }
  }

  return {
    headerHeight,
    documentHeight,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    screens,
    cut,
    smallTargets,
    tinyTargets,
  };
};

const browser = await chromium.launch(args.channel ? { channel: args.channel } : {});
const results = [];

for (const route of routes) {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport,
      storageState: route.storage || undefined,
      reducedMotion: 'reduce',
    });
    // CLS as web.dev defines it: the largest session window (shifts less than
    // 1 s apart, 5 s at most), not the sum of every shift.
    await context.addInitScript(() => {
      window.__cls = 0;
      let windowValue = 0;
      let first = 0;
      let last = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue;
          if (windowValue && entry.startTime - last < 1000 && entry.startTime - first < 5000) {
            windowValue += entry.value;
          } else {
            windowValue = entry.value;
            first = entry.startTime;
          }
          last = entry.startTime;
          window.__cls = Math.max(window.__cls, windowValue);
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 200));
    });
    page.on('pageerror', (error) => consoleErrors.push(String(error).slice(0, 200)));

    const id = `${route.name}-${viewport.width}x${viewport.height}`;
    const entry = { route: route.name, path: route.path, viewport: `${viewport.width}x${viewport.height}` };
    try {
      await page.goto(base + route.path, { waitUntil: 'load' });
      // The ready marker is the readiness signal. 'networkidle' is discouraged
      // by Playwright and never fires on a page that polls: fallback only.
      if (ready) await page.locator(ready).first().waitFor({ state: 'attached', timeout: 15000 });
      else await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      // A fixed settle time on purpose: late shifts must have a chance to happen.
      await page.waitForTimeout(600);
      const measured = await page.evaluate(inPage, { headerSelector, blockSelector, tapMin: limits.tap, tapMinimum: limits.tapMinimum });
      const cls = Number((await page.evaluate(() => window.__cls)).toFixed(4));
      // Same options for both shots: no caret, finished animations, CSS pixels,
      // so two identical screens give identical bytes.
      const shot = { animations: 'disabled', caret: 'hide', scale: 'css' };
      const pixels = await page.screenshot({ ...shot, type: 'png' });
      const hash = createHash('sha1').update(pixels).digest('hex');
      await page.screenshot({ ...shot, path: join(out, `${id}.jpg`), type: 'jpeg', quality: 60 });
      Object.assign(entry, measured, {
        cls,
        consoleErrors,
        worstEmpty: Math.max(0, ...measured.screens.slice(0, -1).map((screen) => screen.empty), measured.screens.length === 1 ? measured.screens[0].empty : 0),
        screenshot: `${id}.jpg`,
        hash,
        unchanged: previous.size > 0 ? previous.get(`${entry.route}@${entry.viewport}`) === hash : undefined,
      });
    } catch (error) {
      entry.error = String(error).slice(0, 300);
    }
    results.push(entry);
    await context.close();
  }
}

await browser.close();
writeFileSync(join(out, 'measure.json'), JSON.stringify({ base, limits, results }, null, 2));

let hardFailures = 0;
const flagged = new Set();
const unchanged = new Set();
console.log('route | viewport | overflow | CLS | worst empty | cut | taps <44 | taps <24 | console | same as previous');
console.log('--- | --- | --- | --- | --- | --- | --- | --- | --- | ---');
for (const entry of results) {
  if (entry.error) {
    hardFailures += 1;
    flagged.add(entry.route);
    console.log(`${entry.route} | ${entry.viewport} | ERROR ${entry.error}`);
    continue;
  }
  const hard = entry.overflow || entry.cls > limits.cls || entry.consoleErrors.length > 0;
  const soft = entry.worstEmpty > limits.empty || entry.cut.length > 0 || entry.smallTargets.length > 0;
  if (hard) hardFailures += 1;
  if (hard || soft) flagged.add(entry.route);
  if (entry.unchanged) unchanged.add(entry.route);
  console.log(
    `${entry.route} | ${entry.viewport} | ${entry.overflow ? 'YES' : 'no'} | ${entry.cls} | ${Math.round(entry.worstEmpty * 100)} % | ${entry.cut.length} | ${entry.smallTargets.length} | ${entry.tinyTargets.length} | ${entry.consoleErrors.length} | ${entry.unchanged === undefined ? '-' : entry.unchanged ? 'YES' : 'no'}`,
  );
}
console.log(`\nFlagged routes: ${[...flagged].join(', ') || 'none'}`);
if (previous.size > 0) console.log(`Unchanged since previous (every viewport identical): ${[...unchanged].filter((route) => results.filter((r) => r.route === route).every((r) => r.unchanged)).join(', ') || 'none'}`);
console.log(`Written: ${join(out, 'measure.json')}`);
process.exit(hardFailures > 0 ? 1 : 0);
