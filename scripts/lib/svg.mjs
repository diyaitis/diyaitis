// Tiny, dependency-free SVG string builder shared by every generator.
// Everything here is deterministic: the same inputs always produce byte-identical output,
// so regenerating assets only creates a diff when the design or the data actually changed.
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const theme = JSON.parse(readFileSync(resolve(ROOT, 'data/theme.json'), 'utf8'));
export const P = theme.palette;

/** Round to `d` decimals and drop "-0". */
export const r = (v, d = 1) => {
  const p = 10 ** d;
  const x = Math.round(v * p) / p;
  return Object.is(x, -0) ? 0 : x;
};

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const attrString = (a) =>
  Object.entries(a)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${esc(typeof v === 'number' ? r(v, 2) : v)}"`)
    .join('');

/** h('rect', {x:1}) or h('g', {}, child1, child2) */
export function h(tag, a = {}, ...children) {
  const kids = children.flat(Infinity).filter((c) => c !== undefined && c !== null && c !== false && c !== '');
  return kids.length ? `<${tag}${attrString(a)}>${kids.join('')}</${tag}>` : `<${tag}${attrString(a)}/>`;
}

// ---------------------------------------------------------------- colour

const hexToRgb = (hex) => {
  const m = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16));
};
const rgbToHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

/** Linear interpolation between two palette colours (t = 0 -> a, t = 1 -> b). */
export const mix = (a, b, t) => {
  const A = hexToRgb(P[a] ?? a);
  const B = hexToRgb(P[b] ?? b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
};

/** Relative luminance + WCAG contrast, used by the validator and by tests. */
export const luminance = (hex) => {
  const [R, G, B] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
};
export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// Named intermediate shades. Every one is an interpolation of two palette colours.
export const C = {
  ...P,
  ink: mix('midnight', 'cosmic', 0.45), // deep panel
  deep: mix('midnight', 'cosmic', 0.25),
  dusk: mix('cosmic', 'lavender', 0.35), // muted lavender for secondary strokes
  mist: mix('lavender', 'pearl', 0.55), // pale lavender text
  rose: mix('blush', 'pearl', 0.35),
  fur: P.lavender,
  furShade: mix('lavender', 'cosmic', 0.28),
  furDeep: mix('lavender', 'cosmic', 0.5),
  furLight: mix('lavender', 'pearl', 0.5),
  line: mix('cosmic', 'midnight', 0.35), // illustration outline
  muted: mix('lavender', 'midnight', 0.35),
  faint: mix('cosmic', 'lavender', 0.18),
};

// ---------------------------------------------------------------- randomness

/** Deterministic PRNG (mulberry32) so starfields never change between builds. */
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (lo, hi) => lo + next() * (hi - lo);
  next.int = (lo, hi) => Math.floor(next.range(lo, hi + 1));
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  return next;
}

// ---------------------------------------------------------------- document

export const REDUCED_MOTION_CSS =
  '.rm-show{display:none}' +
  '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rm-hide{display:none!important}.rm-show{display:inline!important}}';

/** CSS that freezes a document in its reduced-motion state regardless of media support. */
export const FORCE_STATIC_CSS = '*{animation:none!important;transition:none!important}.rm-hide{display:none!important}.rm-show{display:inline!important}';
export const isAnimated = (svg) => /@keyframes|<animate|<set\b/.test(svg);
/** Static twin of an animated SVG: identical artwork, frozen exactly as reduced motion shows it. */
export function toStatic(svg) {
  const i = svg.indexOf('</style>');
  if (i < 0) throw new Error('toStatic: document has no <style>');
  return svg.slice(0, i) + FORCE_STATIC_CSS + svg.slice(i);
}
/** Path of the static twin for an asset path (assets/x/y.svg -> assets/static/x/y.svg). */
export const staticPath = (rel) => rel.replace(/^assets\//, 'assets/static/');

/**
 * Wrap content into a standalone, accessible SVG document.
 * Text is outlined, so `title` + `desc` carry the readable content for assistive tech.
 */
export function doc({ w, h: hgt, title, desc = '', defs = [], css = '', body = [], label }) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}" ` +
    `role="img" aria-labelledby="svg-title svg-desc" fill="none">` +
    `<title id="svg-title">${esc(label ?? title)}</title>` +
    `<desc id="svg-desc">${esc(desc)}</desc>` +
    `<style>${REDUCED_MOTION_CSS}${css}</style>` +
    `<defs>${[defs].flat(Infinity).filter(Boolean).join('')}</defs>` +
    [body].flat(Infinity).filter(Boolean).join('') +
    `</svg>\n`
  );
}

/** Atomic write: write to a temp file, then rename, so a crash never leaves half an SVG behind. */
export function writeAtomic(path, content) {
  const abs = resolve(ROOT, path);
  mkdirSync(dirname(abs), { recursive: true });
  const tmp = `${abs}.tmp-${process.pid}`;
  writeFileSync(tmp, content);
  renameSync(tmp, abs);
  return abs;
}

/** Keyframes helper: kf('blink', {0:'opacity:1', 50:'opacity:0'}) */
export const kf = (name, frames) =>
  `@keyframes ${name}{${Object.entries(frames)
    .map(([k, v]) => `${k}%{${v}}`)
    .join('')}}`;

/** Polar helper */
export const polar = (cx, cy, rad, deg) => [cx + rad * Math.cos((deg * Math.PI) / 180), cy + rad * Math.sin((deg * Math.PI) / 180)];
