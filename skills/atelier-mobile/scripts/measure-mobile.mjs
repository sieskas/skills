#!/usr/bin/env node
// Measures what a number can settle about a phone screen, per route and state:
// viewport meta, reflow at 320 px and the other phone widths, landscape,
// touch targets (48, 44 and 24 px, with the WCAG 2.5.8 spacing exception),
// gaps between targets, text and form-field sizes, text contrast, fields
// without a name or an input hint, where the primary action sits, what the
// fixed bars take from the screen, layout shift, endless animations.
// Usage: node measure-mobile.mjs --base URL --routes routes.json [--out DIR]
//        [--ready SELECTOR] [--primary SELECTOR] [--widths 320,360,390,430]
//        [--height 844] [--channel chrome|msedge]
// routes.json: [{ "name", "path", "storage"?, "steps"?: [{ "click": sel } |
//   { "fill": [sel, text] } | { "wait": ms }] }]: steps bring the page to the
//   state to measure, with Playwright selectors.
// Run it from a folder where `playwright` is installed. It measures; it does
// not judge: reach, hierarchy and feedback are the judge's.

import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, value, index, all) => {
    if (value.startsWith('--')) pairs.push([value.slice(2), all[index + 1] ?? 'true']);
    return pairs;
  }, []),
);
if (!args.base || !args.routes) {
  console.error('Usage: node measure-mobile.mjs --base URL --routes routes.json [--out DIR] [--ready SELECTOR] [--primary SELECTOR]');
  process.exit(2);
}

const base = args.base.replace(/\/$/, '');
const routes = JSON.parse(readFileSync(args.routes, 'utf8'));
const widths = (args.widths ?? '320,360,390,430').split(',').map(Number);
const height = Number(args.height ?? 844);
const mainWidth = widths.includes(390) ? 390 : widths[Math.floor(widths.length / 2)];
const out = args.out ?? 'measure-mobile-out';
const ready = args.ready;
const primarySelector = args.primary ?? '[data-primary]';
// 24 px: WCAG 2.2 AA (2.5.8). 44 px: Apple HIG and WCAG 2.5.5 (AAA).
// 48 px: Material Design 3. 8 px: Material's separation between targets.
// 16 px: body text on a phone, and the field size under which iOS Safari zooms.
const limits = { tapMinimum: 24, tapApple: 44, tapMaterial: 48, gap: 8, body: 16, smallest: 12, field: 16, cls: 0.1 };
const userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

mkdirSync(out, { recursive: true });

const inPage = ({ limits, primarySelector }) => {
  const viewWidth = window.innerWidth;
  const viewHeight = window.innerHeight;
  const visible = (element) => {
    const style = getComputedStyle(element);
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const name = (element) => (element.getAttribute('aria-label')
    || (element.getAttribute('aria-labelledby') || '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ')
    || (element.labels && [...element.labels].map((label) => label.textContent).join(' '))
    || element.textContent || element.getAttribute('alt') || element.getAttribute('title') || '').trim().replace(/\s+/g, ' ');
  const label = (element) => `${element.tagName.toLowerCase()} ${name(element).slice(0, 40)}`.trim();

  // Viewport meta: needed for a phone layout; zoom must stay possible (WCAG 1.4.4).
  const meta = document.querySelector('meta[name="viewport"]')?.getAttribute('content') ?? '';
  const maximumScale = Number((meta.match(/maximum-scale\s*=\s*([\d.]+)/) || [])[1] ?? 10);
  const viewport = {
    content: meta,
    present: /width\s*=\s*device-width/.test(meta),
    zoomBlocked: /user-scalable\s*=\s*(no|0)/.test(meta) || maximumScale < 2,
    viewportFitCover: /viewport-fit\s*=\s*cover/.test(meta),
  };

  // Touch targets.
  const targetSelector = 'a[href],button,input:not([type="hidden"]),select,textarea,summary,[role="button"],[role="tab"],[role="menuitem"],[role="switch"],[role="checkbox"],[role="radio"],[role="link"],[onclick],[data-on-click]';
  const targets = [...document.querySelectorAll(targetSelector)].filter(visible).map((element) => {
    const rect = element.getBoundingClientRect();
    const inline = element.tagName === 'A' && getComputedStyle(element).display === 'inline';
    return { element, rect, inline, label: label(element), named: name(element).length > 0 };
  });
  const sized = targets.filter((target) => !target.inline);
  const under = (limit) => sized.filter((t) => t.rect.width < limit || t.rect.height < limit)
    .map((t) => `${t.label} ${Math.round(t.rect.width)}×${Math.round(t.rect.height)}`);
  // WCAG 2.5.8 spacing exception: a 24 px circle centred on an undersized target
  // must not touch another target, nor the circle of another undersized one.
  const tiny = sized.filter((t) => t.rect.width < limits.tapMinimum || t.rect.height < limits.tapMinimum);
  const centre = (rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  const tinyUnspaced = tiny.filter((small) => {
    const c = centre(small.rect);
    return targets.some((other) => {
      if (other === small || other.element.contains(small.element) || small.element.contains(other.element)) return false;
      if (tiny.includes(other)) {
        const d = centre(other.rect);
        return Math.hypot(c.x - d.x, c.y - d.y) < limits.tapMinimum;
      }
      const dx = Math.max(other.rect.left - c.x, 0, c.x - other.rect.right);
      const dy = Math.max(other.rect.top - c.y, 0, c.y - other.rect.bottom);
      return Math.hypot(dx, dy) < limits.tapMinimum / 2;
    });
  }).map((t) => `${t.label} ${Math.round(t.rect.width)}×${Math.round(t.rect.height)}`);
  const closePairs = [];
  for (let i = 0; i < sized.length; i += 1) {
    for (let j = i + 1; j < sized.length; j += 1) {
      const a = sized[i];
      const b = sized[j];
      if (a.element.contains(b.element) || b.element.contains(a.element)) continue;
      const dx = Math.max(a.rect.left - b.rect.right, b.rect.left - a.rect.right, 0);
      const dy = Math.max(a.rect.top - b.rect.bottom, b.rect.top - a.rect.bottom, 0);
      const gap = Math.hypot(dx, dy);
      const small = Math.min(a.rect.width, a.rect.height, b.rect.width, b.rect.height) < limits.tapMaterial;
      if (gap < limits.gap && small) closePairs.push(`${a.label} | ${b.label} : ${Math.round(gap)} px`);
    }
  }
  const unnamed = targets.filter((t) => !t.named).map((t) => `${t.label} ${Math.round(t.rect.width)}×${Math.round(t.rect.height)}`);

  // Text: sizes and contrast against the nearest opaque background.
  const parse = (value) => {
    const match = value.match(/rgba?\(([^)]+)\)/);
    if (!match) return null;
    const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  };
  const over = (top, under_) => ({
    r: top.r * top.a + under_.r * (1 - top.a),
    g: top.g * top.a + under_.g * (1 - top.a),
    b: top.b * top.a + under_.b * (1 - top.a),
    a: 1,
  });
  const luminance = ({ r, g, b }) => [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, c, index) => sum + c * [0.2126, 0.7152, 0.0722][index], 0);
  const backgroundOf = (element) => {
    const layers = [];
    let uncertain = false;
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== 'none') uncertain = true;
      const colour = parse(style.backgroundColor);
      if (colour && colour.a > 0) {
        layers.push(colour);
        if (colour.a === 1) break;
      }
    }
    let result = { r: 255, g: 255, b: 255, a: 1 };
    for (const layer of layers.reverse()) result = over(layer, result);
    return { colour: result, uncertain };
  };
  let characters = 0;
  let charactersUnderBody = 0;
  const smallText = new Map();
  const lowContrast = new Map();
  let contrastUncertain = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent.trim().replace(/\s+/g, ' ');
    const parent = node.parentElement;
    if (!text || !parent || !visible(parent) || parent.closest('script,style,noscript')) continue;
    const style = getComputedStyle(parent);
    const size = parseFloat(style.fontSize);
    characters += text.length;
    if (size < limits.body) charactersUnderBody += text.length;
    if (size < limits.smallest) smallText.set(`${text.slice(0, 40)} · ${size} px`, true);
    const foreground = parse(style.color);
    if (!foreground) continue;
    const background = backgroundOf(parent);
    if (background.uncertain) { contrastUncertain += 1; continue; }
    const colour = over(foreground, background.colour);
    const [light, dark] = [luminance(colour), luminance(background.colour)].sort((a, b) => b - a);
    const ratio = (light + 0.05) / (dark + 0.05);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) lowContrast.set(`${text.slice(0, 40)} · ${ratio.toFixed(2)}:1 · ${size} px`, true);
  }

  // Form fields: iOS Safari zooms on a field under 16 px; a field needs a
  // name, and a hint for the keyboard and for autofill.
  const fields = [...document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]),select,textarea')].filter(visible);
  const fieldsUnder = fields.filter((f) => parseFloat(getComputedStyle(f).fontSize) < limits.field)
    .map((f) => `${label(f)} · ${parseFloat(getComputedStyle(f).fontSize)} px`);
  const fieldsUnnamed = fields.filter((f) => !name(f).replace(f.value ?? '', '').trim() && !f.getAttribute('aria-label')).map(label);
  const fieldsNoHint = fields.filter((f) => f.tagName === 'INPUT' && (f.type === 'text' || !f.getAttribute('type'))
    && !f.getAttribute('inputmode') && !f.getAttribute('autocomplete')).map(label);

  // Reach: where the primary action sits. The lower half is the easy half
  // for a thumb on a phone held in one hand.
  const primaryElement = document.querySelector(primarySelector);
  const primary = primaryElement && visible(primaryElement)
    ? (() => {
      const rect = primaryElement.getBoundingClientRect();
      const y = (rect.top + rect.height / 2) / viewHeight;
      return { label: label(primaryElement), centreY: Number(y.toFixed(2)), lowerHalf: y >= 0.5 && y <= 1, onFirstScreen: rect.bottom <= viewHeight && rect.top >= 0, size: `${Math.round(rect.width)}×${Math.round(rect.height)}` };
    })()
    : null;

  // Chrome: what fixed and sticky bars take from the screen.
  let bars = 0;
  let bottomBar = false;
  for (const element of document.querySelectorAll('body *')) {
    const style = getComputedStyle(element);
    if ((style.position !== 'fixed' && style.position !== 'sticky') || !visible(element)) continue;
    const rect = element.getBoundingClientRect();
    if (rect.width < viewWidth * 0.8 || rect.height > viewHeight * 0.5) continue;
    bars += rect.height;
    if (rect.bottom >= viewHeight - 2) bottomBar = true;
  }
  const bottomNav = [...document.querySelectorAll('nav,[role="tablist"],[role="navigation"]')].filter(visible)
    .filter((nav) => nav.getBoundingClientRect().top > viewHeight * 0.75)
    .map((nav) => nav.querySelectorAll('a[href],button,[role="tab"]').length);
  const styles = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n')
    + [...document.querySelectorAll('[style]')].map((e) => e.getAttribute('style')).join('\n');

  return {
    viewport,
    overflow: document.documentElement.scrollWidth > viewWidth + 1,
    documentHeight: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
    targets: { count: sized.length, under48: under(limits.tapMaterial), under44: under(limits.tapApple), under24: under(limits.tapMinimum), under24Unspaced: tinyUnspaced, closePairs, unnamed },
    text: { shareUnderBody: Number((charactersUnderBody / Math.max(1, characters)).toFixed(2)), under12: [...smallText.keys()], lowContrast: [...lowContrast.keys()], contrastUncertain },
    fields: { count: fields.length, under16: fieldsUnder, unnamed: fieldsUnnamed, noKeyboardHint: fieldsNoHint },
    primary,
    chrome: { barsShare: Number((bars / viewHeight).toFixed(2)), bottomBar, bottomNavItems: bottomNav, usesSafeArea: /safe-area-inset/.test(styles), uses100vh: /100vh/.test(styles) },
    placeholderText: (document.body.innerText.match(/lorem ipsum|placeholder text/gi) || []).length
      + (document.body.innerText.match(/\b(TODO|TBD|FIXME)\b/g) || []).length,
    endlessAnimations: document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).length,
  };
};

const runSteps = async (page, steps = []) => {
  for (const step of steps) {
    if (step.click) await page.locator(step.click).first().click();
    else if (step.fill) await page.locator(step.fill[0]).first().fill(step.fill[1]);
    else if (step.wait) await page.waitForTimeout(step.wait);
  }
};

const open = async (browser, route, viewport, reducedMotion) => {
  const context = await browser.newContext({
    viewport, userAgent, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
    storageState: route.storage || undefined, reducedMotion,
  });
  await context.addInitScript(() => {
    window.__cls = 0;
    let windowValue = 0;
    let first = 0;
    let last = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        if (windowValue && entry.startTime - last < 1000 && entry.startTime - first < 5000) windowValue += entry.value;
        else { windowValue = entry.value; first = entry.startTime; }
        last = entry.startTime;
        window.__cls = Math.max(window.__cls, windowValue);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 200)); });
  page.on('pageerror', (error) => consoleErrors.push(String(error).slice(0, 200)));
  await page.goto(base + route.path, { waitUntil: 'load' });
  if (ready) await page.locator(ready).first().waitFor({ state: 'attached', timeout: 15000 });
  else await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await runSteps(page, route.steps);
  await page.waitForTimeout(600);
  return { context, page, consoleErrors };
};

const browser = await chromium.launch(args.channel ? { channel: args.channel } : {});
const results = [];
for (const route of routes) {
  const entry = { route: route.name, path: route.path, viewport: `${mainWidth}x${height}` };
  try {
    const main = await open(browser, route, { width: mainWidth, height }, 'no-preference');
    Object.assign(entry, await main.page.evaluate(inPage, { limits, primarySelector }));
    entry.cls = Number((await main.page.evaluate(() => window.__cls)).toFixed(4));
    entry.consoleErrors = main.consoleErrors;
    entry.screenshot = `${route.name}-${mainWidth}x${height}.jpg`;
    await main.page.screenshot({ path: join(out, entry.screenshot), type: 'jpeg', quality: 70, scale: 'css', caret: 'hide' });
    // WCAG 1.4.12: the content must survive wider text spacing. Counts the
    // text boxes that clip once it is applied, and whether the page overflows.
    await main.page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
    entry.textSpacing = await main.page.evaluate(() => {
      const clipped = [];
      for (const element of document.querySelectorAll('body *')) {
        const style = getComputedStyle(element);
        // Only boxes that hold text of their own: a scrolling screen is not a clipped label.
        const ownText = [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
        if (!ownText || !/hidden|clip/.test(style.overflow + style.overflowX + style.overflowY)) continue;
        if (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1) {
          clipped.push(element.textContent.trim().replace(/\s+/g, ' ').slice(0, 40));
        }
      }
      return { clipped, overflow: document.documentElement.scrollWidth > window.innerWidth + 1 };
    });
    await main.context.close();

    // Reflow: no sideways scroll from 320 px (WCAG 1.4.10) to the widest phone, nor in landscape.
    entry.overflowAt = [];
    for (const width of widths.filter((w) => w !== mainWidth)) {
      const other = await open(browser, route, { width, height }, 'no-preference');
      if (await other.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) entry.overflowAt.push(`${width}`);
      await other.context.close();
    }
    const landscape = await open(browser, route, { width: height, height: mainWidth }, 'no-preference');
    if (await landscape.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) entry.overflowAt.push('landscape');
    await landscape.context.close();
    if (entry.overflow) entry.overflowAt.unshift(`${mainWidth}`);

    // Motion must stop when the reader asked for less of it.
    const calm = await open(browser, route, { width: mainWidth, height }, 'reduce');
    entry.animationsUnderReducedMotion = await calm.page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    await calm.context.close();
  } catch (error) {
    entry.error = String(error).slice(0, 300);
  }
  results.push(entry);
}
await browser.close();
writeFileSync(join(out, 'measure-mobile.json'), JSON.stringify({ base, limits, widths, results }, null, 2));

let hardFailures = 0;
console.log('route | overflow at | <24 unspaced | <44 | <48 | close pairs | unnamed | text <12 | under 16 | low contrast | fields <16 | primary | bars | CLS | console');
console.log('--- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | ---');
for (const entry of results) {
  if (entry.error) { console.log(`${entry.route} | ERROR ${entry.error}`); hardFailures += 1; continue; }
  const hard = entry.overflowAt.length > 0 || entry.targets.under24Unspaced.length > 0 || !entry.viewport.present
    || entry.viewport.zoomBlocked || entry.fields.under16.length > 0 || entry.cls > limits.cls || entry.consoleErrors.length > 0;
  if (hard) hardFailures += 1;
  const primary = entry.primary ? `${entry.primary.centreY}${entry.primary.lowerHalf ? '' : ' (upper half)'}` : 'not marked';
  console.log([
    entry.route, entry.overflowAt.join(' ') || 'none', entry.targets.under24Unspaced.length, entry.targets.under44.length,
    entry.targets.under48.length, entry.targets.closePairs.length, entry.targets.unnamed.length, entry.text.under12.length,
    `${Math.round(entry.text.shareUnderBody * 100)} %`, entry.text.lowContrast.length, entry.fields.under16.length, primary,
    `${Math.round(entry.chrome.barsShare * 100)} %`, entry.cls, entry.consoleErrors.length,
  ].join(' | '));
  if (!entry.viewport.present) console.log(`  ${entry.route}: no <meta name="viewport" content="width=device-width">`);
  if (entry.viewport.zoomBlocked) console.log(`  ${entry.route}: zoom is blocked (${entry.viewport.content})`);
}
console.log(`\nWritten: ${join(out, 'measure-mobile.json')}`);
process.exit(hardFailures > 0 ? 1 : 0);
