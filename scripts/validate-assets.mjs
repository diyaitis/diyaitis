#!/usr/bin/env node
// Static QA for every SVG the README uses.
//   node scripts/validate-assets.mjs [paths...]   (default: everything under assets/)
// Checks: well-formed XML, root attributes, accessibility title, no scripts / foreignObject /
// event handlers / external references / <text> (all text is outlined), unique ids, every
// url(#id) and href="#id" resolves, palette conformance (every colour is a blend of the five
// palette colours), reduced-motion coverage for CSS and SMIL animation, and size budgets.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, relative, join } from 'node:path';
import { DOMParser } from '@xmldom/xmldom';
import { ROOT, P } from './lib/svg.mjs';

const PALETTE = Object.values(P).map(hexToRgb);
const NAMED_OK = new Set(['none', 'transparent', 'currentcolor', 'inherit']);
export const BUDGETS = [
  { test: /^assets\/hero\/celestial-hero(-static)?\.svg$/, max: 350_000, label: 'hero' },
  { test: /^assets\/projects\//, max: 150_000, label: 'flagship card' },
  { test: /^assets\/(lab|nav|headings|dividers)\//, max: 60_000, label: 'chrome' },
  { test: /.*/, max: 200_000, label: 'section' },
];
export const TOTAL_BUDGET = 3_000_000;

function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** Exact distance (0-255 units) from a colour to the convex hull of the palette colours:
 * project onto every simplex spanned by 1-4 palette colours and keep the nearest feasible one. */
const SUBSETS = (() => {
  const out = [];
  const n = PALETTE.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    const idx = [...Array(n).keys()].filter((i) => mask & (1 << i));
    if (idx.length <= 4) out.push(idx);
  }
  return out;
})();

function solve(A, b) {
  // Gaussian elimination with partial pivoting; returns null when singular.
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) < 1e-9) return null;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((row, i) => row[n] / row[i]);
}

export function paletteDistance(hex) {
  const c = hexToRgb(hex);
  let best = Infinity;
  for (const idx of SUBSETS) {
    const p0 = PALETTE[idx[0]];
    if (idx.length === 1) { best = Math.min(best, Math.hypot(...c.map((v, k) => v - p0[k]))); continue; }
    const V = idx.slice(1).map((i) => PALETTE[i].map((v, k) => v - p0[k]));
    const G = V.map((vi) => V.map((vj) => vi.reduce((s, x, k) => s + x * vj[k], 0)));
    const rhs = V.map((vi) => vi.reduce((s, x, k) => s + x * (c[k] - p0[k]), 0));
    const a = solve(G, rhs);
    if (!a) continue;
    const w0 = 1 - a.reduce((s, x) => s + x, 0);
    if (w0 < -1e-9 || a.some((x) => x < -1e-9)) continue;
    const q = p0.map((v, k) => v + V.reduce((s, vi, i) => s + a[i] * vi[k], 0));
    best = Math.min(best, Math.hypot(...q.map((v, k) => v - c[k])));
  }
  return best;
}

const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
const NAMED_COLOR_PROPS = /(?:^|[;{\s])(fill|stroke|stop-color|flood-color|lighting-color|color)\s*:\s*([a-zA-Z]+)/g;

export function validateSvg(path, text) {
  const errors = [];
  const warn = [];
  const rel = relative(ROOT, path).replace(/\\/g, '/');
  const parseErrors = [];
  let dom;
  try {
    dom = new DOMParser({ onError: (level, msg) => { if (level !== 'warning') parseErrors.push(msg); } }).parseFromString(text, 'image/svg+xml');
  } catch (err) {
    parseErrors.push(err?.message ?? String(err));
  }
  if (parseErrors.length) return { errors: [`XML: ${parseErrors[0]}`], warn, rel };
  const root = dom.documentElement;
  if (!root || root.nodeName !== 'svg') return { errors: ['root element is not <svg>'], warn, rel };
  if (root.getAttribute('xmlns') !== 'http://www.w3.org/2000/svg') errors.push('missing SVG namespace');
  const vb = root.getAttribute('viewBox');
  if (!/^0 0 \d+(\.\d+)? \d+(\.\d+)?$/.test(vb ?? '')) errors.push(`bad viewBox "${vb}"`);
  for (const a of ['width', 'height']) if (!root.getAttribute(a)) errors.push(`missing ${a}`);
  if (root.getAttribute('role') !== 'img') errors.push('root role is not "img"');
  const titleEl = root.getElementsByTagName('title')[0];
  if (!titleEl || !titleEl.textContent.trim()) errors.push('missing <title>');

  const ids = new Map();
  const all = root.getElementsByTagName('*');
  const refs = [];
  let smil = 0;
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    const name = el.nodeName;
    if (name === 'script') errors.push('contains <script>');
    if (name === 'foreignObject') errors.push('contains <foreignObject>');
    if (name === 'text' || name === 'tspan') errors.push('contains <text> (text must be outlined)');
    if (name === 'image') errors.push('contains <image>');
    if (['animate', 'animateMotion', 'animateTransform', 'set'].includes(name)) {
      smil++;
      let p = el.parentNode, covered = false;
      while (p && p.nodeType === 1) { if ((p.getAttribute('class') ?? '').split(/\s+/).includes('rm-hide')) { covered = true; break; } p = p.parentNode; }
      if (!covered) errors.push(`SMIL <${name}> is not inside an .rm-hide element (cannot be stopped by reduced motion)`);
    }
    for (let k = 0; k < el.attributes.length; k++) {
      const at = el.attributes[k];
      const an = at.name, av = at.value;
      if (/^on/i.test(an)) errors.push(`event handler attribute ${an}`);
      if (an === 'id') { if (ids.has(av)) errors.push(`duplicate id "${av}"`); ids.set(av, name); }
      if (an === 'href' || an === 'xlink:href') {
        if (!av.startsWith('#')) errors.push(`external reference ${an}="${av}"`);
        else refs.push(av.slice(1));
      }
      for (const m of av.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
        if (!m[1].startsWith('#')) errors.push(`external url(${m[1]})`);
        else refs.push(m[1].slice(1));
      }
      if (['fill', 'stroke', 'stop-color', 'flood-color', 'color', 'style'].includes(an)) checkColors(av, `${name}@${an}`, errors);
      if (['fill', 'stroke', 'stop-color', 'color'].includes(an) && /^[a-zA-Z]+$/.test(av) && !NAMED_OK.has(av.toLowerCase())) errors.push(`named colour ${an}="${av}"`);
    }
  }
  const styleText = [...Array.from({ length: root.getElementsByTagName('style').length }, (_, i) => root.getElementsByTagName('style')[i].textContent)].join('\n');
  if (/@import|@font-face/.test(styleText)) errors.push('style uses @import/@font-face');
  for (const m of styleText.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    if (!m[1].startsWith('#')) errors.push(`external url(${m[1]}) in <style>`);
    else refs.push(m[1].slice(1));
  }
  checkColors(styleText, '<style>', errors);
  for (const m of styleText.matchAll(NAMED_COLOR_PROPS)) if (!NAMED_OK.has(m[2].toLowerCase())) errors.push(`named colour in <style>: ${m[1]}:${m[2]}`);
  for (const ref of new Set(refs)) if (!ids.has(ref)) errors.push(`unresolved reference #${ref}`);
  const animated = /@keyframes/.test(styleText) || smil > 0;
  if (animated && !/prefers-reduced-motion:\s*reduce/.test(styleText)) errors.push('animated but no prefers-reduced-motion rule');
  if (animated && !/\.rm-hide\{display:none!important\}/.test(styleText.replace(/\s+/g, ''))) errors.push('reduced-motion rule does not hide .rm-hide');
  const size = Buffer.byteLength(text);
  const budget = BUDGETS.find((b) => b.test.test(rel));
  if (budget && size > budget.max) errors.push(`${budget.label} budget exceeded: ${size} > ${budget.max} bytes`);
  return { errors: [...new Set(errors)], warn, rel, size, animated };
}

function checkColors(text, where, errors) {
  for (const m of text.replace(/url\(\s*['"]?#[^)]*\)/g, '').replace(/href="#[^"]*"/g, '').matchAll(COLOR_RE)) {
    const c = m[0];
    if (!c.startsWith('#')) { errors.push(`non-hex colour ${c} in ${where}`); continue; }
    if (![4, 7].includes(c.length)) { errors.push(`unsupported colour form ${c} in ${where}`); continue; }
    const d = paletteDistance(c);
    if (d > 1.5) errors.push(`off-palette colour ${c} in ${where} (distance ${d.toFixed(1)})`);
  }
}

/** Bytes a visitor downloads for the default (animated) README: every local <img src>, counted once. */
export function readmePageWeight(readme = resolve(ROOT, 'README.md')) {
  const md = readFileSync(readme, 'utf8');
  const srcs = new Set([...md.matchAll(/<img\b[^>]*\bsrc="(assets\/[^"]+)"/g)].map((m) => m[1]));
  let bytes = 0;
  for (const s of srcs) bytes += statSync(resolve(ROOT, s)).size;
  return { bytes, files: srcs.size };
}

export function listSvgs(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...listSvgs(p));
    else if (name.endsWith('.svg')) out.push(p);
  }
  return out.sort();
}

export function validateAll(paths) {
  const files = paths.flatMap((p) => (statSync(p).isDirectory() ? listSvgs(p) : [p]));
  const results = files.map((f) => validateSvg(f, readFileSync(f, 'utf8')));
  const total = results.reduce((s, r) => s + (r.size ?? 0), 0);
  return { results, total };
}

if (process.argv[1]?.endsWith('validate-assets.mjs')) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const targets = (args.length ? args : ['assets']).map((p) => resolve(ROOT, p));
  const { results, total } = validateAll(targets);
  let bad = 0;
  for (const r of results) {
    if (r.errors.length) { bad++; console.log(`✗ ${r.rel}`); for (const e of r.errors.slice(0, 12)) console.log(`    ${e}`); if (r.errors.length > 12) console.log(`    … ${r.errors.length - 12} more`); }
  }
  if (process.argv.includes('--sizes')) for (const r of [...results].sort((a, b) => b.size - a.size)) console.log(`${String(r.size).padStart(8)}  ${r.rel}`);
  let totalNote = '';
  if (!args.length) {
    const pw = readmePageWeight();
    totalNote = ` · README page weight ${(pw.bytes / 1e6).toFixed(2)} MB across ${pw.files} images (budget ${(TOTAL_BUDGET / 1e6).toFixed(1)} MB) · ${(total / 1e6).toFixed(2)} MB in assets/ including static twins`;
    if (pw.bytes > TOTAL_BUDGET) { console.log('README page-weight budget exceeded'); bad++; }
  }
  console.log(`${results.length - bad}/${results.length} SVGs passed${totalNote}`);
  process.exit(bad ? 1 : 0);
}
