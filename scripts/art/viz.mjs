// Diagram primitives for the project-card visualisations. All coordinates are local to the
// visualisation panel (origin = panel top-left). Moving parts use SMIL <animateMotion> for paths
// (supported everywhere) and CSS for everything else; movers carry `rm-hide` so reduced-motion
// users get a clean static diagram.
import { C, h, r, kf, mix } from '../lib/svg.mjs';
import { sparkleD } from '../lib/ornaments.mjs';

/** Rounded node with optional icon (drawn centred at icon-anchor), label and sub-label. */
export function node(T, { x, y, w, h: hh, label, sub, icon, accent = C.lavender, fill = C.ink, rx = 12, size = 14.5, subSize = 12.5, align = 'center', cls, glow = false }) {
  const kids = [];
  if (glow) kids.push(h('rect', { x: x - 4, y: y - 4, width: w + 8, height: hh + 8, rx: rx + 4, fill: accent, opacity: 0.12, class: 'vglow' }));
  kids.push(h('rect', { x, y, width: w, height: hh, rx, fill, stroke: accent, 'stroke-opacity': 0.7, 'stroke-width': 1.3 }));
  const tx = align === 'center' ? x + w / 2 : x + (icon ? 40 : 14);
  const anchor = align === 'center' ? 'middle' : 'start';
  if (icon && align !== 'center') kids.push(h('g', { transform: `translate(${r(x + 21)} ${r(y + hh / 2)})` }, icon));
  if (icon && align === 'center') kids.push(h('g', { transform: `translate(${r(x + w / 2)} ${r(y + (label ? hh * 0.36 : hh / 2))})` }, icon));
  const ly = icon && align === 'center' ? y + hh * 0.36 + 26 : y + hh / 2 + (sub ? -2 : size * 0.36);
  if (label) kids.push(T.text(label, { font: 'sans7', size, x: tx, y: ly, anchor, fill: C.pearl }));
  if (sub) kids.push(T.text(sub, { font: 'mono5', size: subSize, x: tx, y: ly + subSize + 4, anchor, fill: C.mist }));
  return h('g', { class: cls }, kids);
}

/** Faint dashed route. */
export const route = (d, { color = C.lavender, opacity = 0.45, width = 1.4, dash = '3 5', marker = false } = {}) =>
  h('path', { d, stroke: color, 'stroke-opacity': opacity, 'stroke-width': width, 'stroke-dasharray': dash, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'marker-end': marker ? 'url(#arr)' : undefined });

/** Arrowhead marker definition (include once per document). */
export const arrowDef = (color = C.lavender) =>
  h('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
    h('path', { d: 'M1 1L9 5L1 9', stroke: color, 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));

/** Glowing particles travelling along a path. */
export function particles(d, { count = 3, dur = 5, colors = [C.blush, C.pearl, C.lavender], rad = 3.4, offset = 0, keyPoints, keyTimes } = {}) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const begin = `${r(-(dur / count) * i - offset, 2)}s`;
    const c = colors[i % colors.length];
    out.push(h('g', { class: 'rm-hide' },
      h('circle', { r: rad * 2.4, fill: c, opacity: 0.18 }),
      h('circle', { r: rad, fill: c }),
      h('animateMotion', { dur: `${dur}s`, begin, repeatCount: 'indefinite', path: d, keyPoints, keyTimes, calcMode: keyPoints ? 'linear' : undefined })));
  }
  return out;
}

/** A single object moving along a path (custom content). */
export const mover = (d, content, { dur = 6, begin = 0, rotate } = {}) =>
  h('g', { class: 'rm-hide' }, content, h('animateMotion', { dur: `${dur}s`, begin: `${begin}s`, repeatCount: 'indefinite', path: d, rotate }));

/** Database cylinder. */
export function cylinder(x, y, w, hh, { fill = C.ink, stroke = C.lavender } = {}) {
  const ry = w * 0.16;
  return h('g', {},
    h('path', { d: `M${x} ${y + ry}V${y + hh - ry}A${w / 2} ${ry} 0 0 0 ${x + w} ${y + hh - ry}V${y + ry}`, fill, stroke, 'stroke-opacity': 0.75, 'stroke-width': 1.3 }),
    h('ellipse', { cx: x + w / 2, cy: y + ry, rx: w / 2, ry, fill: mix('cosmic', 'lavender', 0.25), stroke, 'stroke-opacity': 0.75, 'stroke-width': 1.3 }),
    h('path', { d: `M${x} ${y + hh * 0.45}A${w / 2} ${ry} 0 0 0 ${x + w} ${y + hh * 0.45}`, stroke, 'stroke-opacity': 0.35, 'stroke-width': 1 }));
}

/** Document sheet with folded corner and text lines. */
export function sheet(x, y, w = 34, hh = 44, { fill = C.pearl, line = C.dusk, lines = 4 } = {}) {
  const f = 9;
  return h('g', {},
    h('path', { d: `M${x} ${y}H${x + w - f}L${x + w} ${y + f}V${y + hh}H${x}Z`, fill, stroke: C.line, 'stroke-width': 1.2 }),
    h('path', { d: `M${x + w - f} ${y}V${y + f}H${x + w}`, stroke: C.line, 'stroke-width': 1.1, fill: mix('pearl', 'lavender', 0.4) }),
    Array.from({ length: lines }, (_, i) => h('path', { d: `M${x + 6} ${y + 15 + i * 7}H${x + w - 7 - (i % 2) * 7}`, stroke: line, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.8 })));
}

/** Browser/app window frame. */
export function windowFrame(T, x, y, w, hh, { title, fill = C.midnight } = {}) {
  return h('g', {},
    h('rect', { x, y, width: w, height: hh, rx: 10, fill, stroke: C.lavender, 'stroke-opacity': 0.6, 'stroke-width': 1.2 }),
    h('path', { d: `M${x} ${y + 20}H${x + w}`, stroke: C.lavender, 'stroke-opacity': 0.3 }),
    [0, 1, 2].map((i) => h('circle', { cx: x + 11 + i * 9, cy: y + 10, r: 2.6, fill: [C.blush, C.lavender, C.mist][i], opacity: 0.85 })),
    title && T.text(title, { font: 'mono5', size: 11.5, x: x + w / 2 + 12, y: y + 14, anchor: 'middle', fill: C.mist }));
}

/** Small mono label. */
export const tag = (T, text, x, y, { anchor = 'middle', size = 13, fill = C.mist, font = 'mono5', ls = 0 } = {}) => T.text(text, { font, size, x, y, anchor, fill, ls });

/** Pill-shaped status badge. */
export function status(T, text, x, y, { fill = C.cosmic, stroke = C.lavender, color = C.pearl, size = 12.5, cls, anchor = 'start', style } = {}) {
  const w = T.measure(text, { font: 'mono5', size }) + 18;
  const x0 = anchor === 'middle' ? x - w / 2 : x;
  return h('g', { class: cls, style },
    h('rect', { x: r(x0), y: y - 11, width: r(w), height: 22, rx: 11, fill, stroke, 'stroke-opacity': 0.7 }),
    T.text(text, { font: 'mono5', size, x: x0 + 9, y: y + size * 0.36, fill: color }));
}

/** Expanding ring pulse (CSS). Requires VIZ_CSS. */
export const pulse = (x, y, rad, { color = C.blush, delay = 0 } = {}) =>
  h('circle', { cx: x, cy: y, r: rad, stroke: color, 'stroke-width': 1.5, class: 'vpulse rm-hide', style: delay ? `animation-delay:${delay}s` : undefined });

export const spark = (x, y, rad, fill = C.pearl, cls) => h('path', { d: sparkleD(x, y, rad), fill, class: cls });

export const VIZ_CSS =
  kf('vpulse', { 0: 'transform:scale(.4);opacity:.9', 100: 'transform:scale(1.8);opacity:0' }) +
  kf('vglow', { 0: 'opacity:.06', 50: 'opacity:.22', 100: 'opacity:.06' }) +
  '.vpulse{animation:vpulse 2.6s ease-out infinite;transform-box:fill-box;transform-origin:center}' +
  '.vglow{animation:vglow 3.2s ease-in-out infinite}';

/** Discrete "which item is active" keyframes: n items, each lit for dur/n. */
export function cycleCss(name, n, dur, { on = 'opacity:1', off = 'opacity:.25' } = {}) {
  let css = '';
  for (let i = 0; i < n; i++) {
    const a = r((i / n) * 100, 2), b = r(((i + 1) / n) * 100, 2);
    const frames = { 0: off };
    if (a > 0) frames[r(a - 0.01, 2)] = off;
    frames[a] = on;
    frames[r(b - 0.01, 2)] = on;
    if (b < 100) frames[b] = off;
    frames[100] = b >= 100 ? on : off;
    css += `@keyframes ${name}${i}{${Object.entries(frames).sort((p, q) => p[0] - q[0]).map(([k, v]) => `${k}%{${v}}`).join('')}}.${name}${i}{animation:${name}${i} ${dur}s step-end infinite}`;
  }
  return css;
}
