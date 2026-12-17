// Render SVG assets (or any URL) to PNG with a real browser, optionally at chosen animation times.
//   node scripts/preview.mjs assets/hero/celestial-hero.svg --t=0,2500,6000 --out=previews/tmp
//   node scripts/preview.mjs https://github.com/... --viewport=1440x900 --full --scheme=dark
// Uses playwright-core with the system's Microsoft Edge (or Chrome via --channel=chrome).
import { chromium } from 'playwright-core';
import { resolve, basename, extname } from 'node:path';
import { mkdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => {
  const [k, v] = a.slice(2).split('=');
  return [k, v ?? true];
}));
const targets = args.filter((a) => !a.startsWith('--'));
const outDir = resolve(opt.out ?? 'previews/tmp');
mkdirSync(outDir, { recursive: true });
const times = String(opt.t ?? '1500').split(',').map(Number);

const browser = await chromium.launch({ channel: opt.channel ?? 'msedge', headless: true });
for (const target of targets) {
  const isHtml = target.endsWith('.html');
  const isUrl = /^https?:/.test(target) || isHtml;
  let vw = 1200, vh = 800;
  if (!isUrl) {
    const src = readFileSync(target, 'utf8');
    const m = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    if (m) [vw, vh] = [Math.ceil(+m[1]), Math.ceil(+m[2])];
  }
  if (opt.viewport) [vw, vh] = String(opt.viewport).split('x').map(Number);
  const scale = Number(opt.scale ?? 1);
  const ctx = await browser.newContext({
    viewport: { width: vw, height: vh },
    deviceScaleFactor: scale,
    colorScheme: opt.scheme ?? 'dark',
    reducedMotion: opt.reduced ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  await page.goto(isHtml || !isUrl ? pathToFileURL(resolve(target)).href : target, { waitUntil: isUrl && !isHtml ? 'networkidle' : 'load', timeout: 90000 });
  const name = isUrl ? (opt.name ?? 'page') : basename(target, extname(target));
  for (const t of times) {
    if (!isUrl) {
      await page.evaluate((ms) => {
        const svg = document.documentElement;
        if (svg.pauseAnimations) { svg.pauseAnimations(); svg.setCurrentTime(ms / 1000); }
        for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; }
      }, t);
      await page.waitForTimeout(60);
    } else {
      await page.waitForTimeout(t);
    }
    const file = resolve(outDir, `${name}${opt.suffix ?? ''}${times.length > 1 ? `-${t}` : ''}.png`);
    await page.screenshot({ path: file, fullPage: Boolean(opt.full) });
    console.log(file);
  }
  await ctx.close();
}
await browser.close();
