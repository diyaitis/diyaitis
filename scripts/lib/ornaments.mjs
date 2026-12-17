// Shared celestial ornament vocabulary: sparkles, starfields, crescents, botanical flourishes,
// constellations and the standard card frame. Keeping these in one place is what makes forty
// separate SVG files read as one design system.
import { C, P, h, r, rng, kf, polar, mix } from './svg.mjs';

/** Four-point sparkle path centred at (x, y). pinch: 0..1 (smaller = thinner arms). */
export const sparkleD = (x, y, rad, pinch = 0.22) => {
  const k = rad * pinch;
  return `M${r(x)} ${r(y - rad)}C${r(x + k * 0.3)} ${r(y - k)} ${r(x + k)} ${r(y - k * 0.3)} ${r(x + rad)} ${r(y)}` +
    `C${r(x + k)} ${r(y + k * 0.3)} ${r(x + k * 0.3)} ${r(y + k)} ${r(x)} ${r(y + rad)}` +
    `C${r(x - k * 0.3)} ${r(y + k)} ${r(x - k)} ${r(y + k * 0.3)} ${r(x - rad)} ${r(y)}` +
    `C${r(x - k)} ${r(y - k * 0.3)} ${r(x - k * 0.3)} ${r(y - k)} ${r(x)} ${r(y - rad)}Z`;
};
export const sparkle = (x, y, rad, a = {}) => h('path', { d: sparkleD(x, y, rad, a.pinch ?? 0.22), fill: a.fill ?? C.pearl, ...a, pinch: undefined });

/** Five-point star path. */
export const starD = (cx, cy, R, ri = R * 0.45, rot = -90) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const [x, y] = polar(cx, cy, i % 2 ? ri : R, rot + i * 36);
    d += `${i ? 'L' : 'M'}${r(x)} ${r(y)}`;
  }
  return d + 'Z';
};

/** Crescent: outer circle minus offset circle. phase shifts the bite (0.25..0.6 looks lunar). */
export const crescentD = (cx, cy, R, bite = 0.42, angle = -35) => {
  // Two-arc crescent built from the intersection points of the two circles.
  const ox = cx + Math.cos((angle * Math.PI) / 180) * R * bite * 1.25;
  const oy = cy + Math.sin((angle * Math.PI) / 180) * R * bite * 1.25;
  const r2 = R * 0.92;
  const dx = ox - cx, dy = oy - cy;
  const d = Math.hypot(dx, dy);
  const a = (R * R - r2 * r2 + d * d) / (2 * d);
  const hh = Math.sqrt(Math.max(R * R - a * a, 0));
  const xm = cx + (a * dx) / d, ym = cy + (a * dy) / d;
  const x1 = xm + (hh * dy) / d, y1 = ym - (hh * dx) / d;
  const x2 = xm - (hh * dy) / d, y2 = ym + (hh * dx) / d;
  return `M${r(x1)} ${r(y1)}A${r(R)} ${r(R)} 0 1 0 ${r(x2)} ${r(y2)}A${r(r2)} ${r(r2)} 0 0 1 ${r(x1)} ${r(y1)}Z`;
};

/** Standard twinkle keyframes (opacity + slight scale) with 6 timing variants. */
export const TWINKLE_CSS =
  kf('tw', { 0: 'opacity:.25', 50: 'opacity:1', 100: 'opacity:.25' }) +
  kf('tws', { 0: 'opacity:.3;transform:scale(.7)', 50: 'opacity:1;transform:scale(1)', 100: 'opacity:.3;transform:scale(.7)' }) +
  '.tw{animation:tw 5s ease-in-out infinite}' +
  '.tws{animation:tws 6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}';

/**
 * Deterministic starfield. Returns markup; requires TWINKLE_CSS in the document.
 * `avoid` is a list of [x, y, w, h] rectangles (e.g. text blocks) kept clear of stars.
 */
export function starfield({ x = 0, y = 0, w, h: hh, count = 60, seed = 7, minR = 0.6, maxR = 1.9, sparkles = 6, avoid = [], colors } = {}) {
  const rand = rng(seed);
  const cols = colors ?? [C.pearl, C.pearl, C.mist, C.lavender, C.rose];
  const out = [];
  const clear = (px, py) => !avoid.some(([ax, ay, aw, ah]) => px > ax && px < ax + aw && py > ay && py < ay + ah);
  let tries = 0;
  while (out.length < count && tries++ < count * 20) {
    const px = x + rand() * w, py = y + rand() * hh;
    if (!clear(px, py)) continue;
    const rad = rand.range(minR, maxR);
    const dur = rand.range(3.2, 8.5).toFixed(1);
    const delay = (-rand() * 8).toFixed(1);
    out.push(h('circle', { cx: r(px), cy: r(py), r: r(rad, 2), fill: rand.pick(cols), class: rad > 1.1 ? 'tw' : undefined, style: rad > 1.1 ? `animation-duration:${dur}s;animation-delay:${delay}s` : undefined, opacity: rad > 1.1 ? undefined : r(rand.range(0.35, 0.8), 2) }));
  }
  tries = 0;
  let made = 0;
  while (made < sparkles && tries++ < sparkles * 30) {
    const px = x + rand() * w, py = y + rand() * hh;
    if (!clear(px, py)) continue;
    made++;
    const rad = rand.range(3.5, 7);
    out.push(h('path', { d: sparkleD(px, py, rad), fill: rand.pick([C.pearl, C.rose, C.mist]), class: 'tws', style: `animation-duration:${rand.range(4, 9).toFixed(1)}s;animation-delay:${(-rand() * 9).toFixed(1)}s` }));
  }
  return h('g', {}, out);
}

/** Shooting star that crosses once per `period` seconds (mostly invisible). */
export function shootingStar({ id, x1, y1, x2, y2, period = 18, delay = 0, len = 120, width = 2 }) {
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const name = `ss${id}`;
  const travel = Math.min(9, (1.3 / period) * 100); // % of period spent moving
  const css =
    kf(name, {
      0: `transform:translate(${r(x1)}px,${r(y1)}px) rotate(${r(ang)}deg) translateX(0);opacity:0`,
      [r(travel * 0.15, 2)]: 'opacity:1',
      [r(travel, 2)]: `transform:translate(${r(x1)}px,${r(y1)}px) rotate(${r(ang)}deg) translateX(${r(dist)}px);opacity:0`,
      100: `transform:translate(${r(x1)}px,${r(y1)}px) rotate(${r(ang)}deg) translateX(${r(dist)}px);opacity:0`,
    }) + `.${name}{animation:${name} ${period}s linear ${delay}s infinite;opacity:0}`;
  const body = h('g', { class: `${name} rm-hide` },
    h('path', { d: `M${-len} 0L0 0`, stroke: `url(#${id}g)`, 'stroke-width': width, 'stroke-linecap': 'round' }),
    h('circle', { cx: 0, cy: 0, r: width * 1.1, fill: C.pearl }));
  const defs = h('linearGradient', { id: `${id}g`, x1: -len, y1: 0, x2: 0, y2: 0, gradientUnits: 'userSpaceOnUse' },
    h('stop', { offset: 0, 'stop-color': C.blush, 'stop-opacity': 0 }),
    h('stop', { offset: 0.7, 'stop-color': C.rose, 'stop-opacity': 0.5 }),
    h('stop', { offset: 1, 'stop-color': C.pearl }));
  return { css, body, defs };
}

/** A small five-petal celestial flower. */
export function flower(x, y, s = 1, { petal = C.blush, core = C.pearl, rot = 0, opacity = 1, cls } = {}) {
  const petals = [];
  for (let i = 0; i < 5; i++) {
    petals.push(h('ellipse', { cx: 0, cy: -5.2 * s, rx: 2.9 * s, ry: 5.2 * s, transform: `rotate(${i * 72})`, fill: petal }));
  }
  return h('g', { transform: `translate(${r(x)} ${r(y)}) rotate(${rot})`, opacity, class: cls }, petals, h('circle', { r: 2.2 * s, fill: core }));
}

/** Leaf as a pointed almond shape. */
export const leafD = (x, y, len, ang) => {
  const [tx, ty] = polar(x, y, len, ang);
  const [c1x, c1y] = polar(x, y, len * 0.55, ang - 32);
  const [c2x, c2y] = polar(x, y, len * 0.55, ang + 32);
  return `M${r(x)} ${r(y)}Q${r(c1x)} ${r(c1y)} ${r(tx)} ${r(ty)}Q${r(c2x)} ${r(c2y)} ${r(x)} ${r(y)}Z`;
};

/** Botanical vine: a gentle S-curve with alternating leaves, tiny buds and a flower at the end. */
export function vine({ x, y, length = 160, dir = 1, color = C.dusk, leaf = C.dusk, bloom = C.blush, seed = 3, scale = 1, flowerAt = true }) {
  const rand = rng(seed);
  const pts = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([x + dir * t * length, y + Math.sin(t * Math.PI * 2) * 9 * scale - t * 6 * scale]);
  }
  const d = 'M' + pts.map(([px, py]) => `${r(px)} ${r(py)}`).join('L');
  const leaves = [];
  for (let i = 3; i < steps - 2; i += 3) {
    const [px, py] = pts[i];
    const up = (i / 3) % 2 === 0;
    const ang = (dir > 0 ? 0 : 180) + (up ? -55 : 55) * dir;
    leaves.push(h('path', { d: leafD(px, py, (9 + rand() * 5) * scale, ang), fill: leaf, opacity: 0.85 }));
    if (rand() > 0.55) leaves.push(h('circle', { cx: r(px + dir * 3), cy: r(py + (up ? 7 : -7) * scale), r: 1.4 * scale, fill: bloom, opacity: 0.8 }));
  }
  const [ex, ey] = pts[steps];
  return h('g', {},
    h('path', { d, stroke: color, 'stroke-width': 1.3 * scale, 'stroke-linecap': 'round', fill: 'none' }),
    leaves,
    flowerAt ? flower(ex, ey, 0.9 * scale, { petal: bloom, core: C.pearl, rot: 12 }) : '');
}

/** Constellation: nodes + thin edges. */
export function constellation(points, edges, { stroke = C.lavender, node = C.pearl, width = 1, opacity = 0.55, rad = 2, cls } = {}) {
  return h('g', { class: cls },
    edges.map(([a, b]) => h('line', { x1: r(points[a][0]), y1: r(points[a][1]), x2: r(points[b][0]), y2: r(points[b][1]), stroke, 'stroke-width': width, opacity })),
    points.map(([x, y], i) => h('circle', { cx: r(x), cy: r(y), r: i % 3 === 0 ? rad * 1.3 : rad, fill: node })));
}

/** The shared card frame: midnight body, cosmic bloom, gradient hairline border, corner sparkles. */
export function cardFrame({ id, w, h: hh, rad = 28, inset = 1.5, glow = [0.82, 0.12], glow2 = [0.12, 0.95], pattern = true }) {
  const defs = [
    h('linearGradient', { id: `${id}bg`, x1: 0, y1: 0, x2: 1, y2: 1 },
      h('stop', { offset: 0, 'stop-color': C.midnight }),
      h('stop', { offset: 1, 'stop-color': C.deep })),
    h('radialGradient', { id: `${id}gl`, cx: glow[0], cy: glow[1], r: 0.62 },
      h('stop', { offset: 0, 'stop-color': C.cosmic, 'stop-opacity': 0.95 }),
      h('stop', { offset: 1, 'stop-color': C.cosmic, 'stop-opacity': 0 })),
    h('radialGradient', { id: `${id}gl2`, cx: glow2[0], cy: glow2[1], r: 0.5 },
      h('stop', { offset: 0, 'stop-color': C.blush, 'stop-opacity': 0.13 }),
      h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
    h('linearGradient', { id: `${id}bd`, x1: 0, y1: 0, x2: 1, y2: 0.3 },
      h('stop', { offset: 0, 'stop-color': C.lavender, 'stop-opacity': 0.75 }),
      h('stop', { offset: 0.5, 'stop-color': C.blush, 'stop-opacity': 0.55 }),
      h('stop', { offset: 1, 'stop-color': C.lavender, 'stop-opacity': 0.75 })),
    pattern && h('pattern', { id: `${id}pt`, width: 28, height: 28, patternUnits: 'userSpaceOnUse' },
      h('circle', { cx: 2, cy: 2, r: 0.8, fill: C.lavender, opacity: 0.16 })),
    h('clipPath', { id: `${id}clip` }, h('rect', { x: inset, y: inset, width: w - inset * 2, height: hh - inset * 2, rx: rad })),
  ];
  const back = [
    h('rect', { x: inset, y: inset, width: w - inset * 2, height: hh - inset * 2, rx: rad, fill: `url(#${id}bg)` }),
    h('rect', { x: inset, y: inset, width: w - inset * 2, height: hh - inset * 2, rx: rad, fill: `url(#${id}gl)` }),
    h('rect', { x: inset, y: inset, width: w - inset * 2, height: hh - inset * 2, rx: rad, fill: `url(#${id}gl2)` }),
    pattern && h('rect', { x: inset, y: inset, width: w - inset * 2, height: hh - inset * 2, rx: rad, fill: `url(#${id}pt)` }),
  ];
  const front = [
    h('rect', { x: inset, y: inset, width: w - inset * 2, height: hh - inset * 2, rx: rad, stroke: `url(#${id}bd)`, 'stroke-width': 1.6 }),
    h('rect', { x: inset + 7, y: inset + 7, width: w - inset * 2 - 14, height: hh - inset * 2 - 14, rx: rad - 6, stroke: C.lavender, 'stroke-opacity': 0.12, 'stroke-width': 1 }),
    sparkle(inset + 22, inset + 22, 4.5, { fill: C.rose, opacity: 0.8 }),
    sparkle(w - inset - 22, hh - inset - 22, 4.5, { fill: C.mist, opacity: 0.8 }),
  ];
  return { defs, back, front, clip: `url(#${id}clip)` };
}

/** Rounded chip with mono label (stack tags). Returns {svg, width}. */
export function chip(T, label, { x, y, size = 15, padX = 12, height = 30, fill = C.cosmic, stroke = C.lavender, text = C.mist, font = 'mono5', strokeOpacity = 0.55 }) {
  const tw = T.measure(label, { font, size });
  const w = tw + padX * 2;
  const svg = h('g', {},
    h('rect', { x: r(x), y: r(y), width: r(w), height, rx: height / 2, fill, 'fill-opacity': 0.75, stroke, 'stroke-opacity': strokeOpacity, 'stroke-width': 1 }),
    T.text(label, { font, size, x: x + padX, y: y + height / 2 + size * 0.36, fill: text }));
  return { svg, width: w };
}

/** Lay chips out left-to-right, wrapping at maxWidth. */
export function chipRow(T, labels, { x, y, maxWidth, gap = 8, rowGap = 9, ...opts }) {
  let cx = x, cy = y;
  const out = [];
  const height = opts.height ?? 30;
  for (const label of labels) {
    const w = T.measure(label, { font: opts.font ?? 'mono5', size: opts.size ?? 15 }) + (opts.padX ?? 12) * 2;
    if (cx + w > x + maxWidth && cx > x) {
      cx = x;
      cy += height + rowGap;
    }
    out.push(chip(T, label, { x: cx, y: cy, ...opts }).svg);
    cx += w + gap;
  }
  return { svg: out.join(''), bottom: cy + height };
}

/** Thin orbital ring (ellipse) with a travelling bead (CSS rotation of a group). */
export function orbitRing({ cx, cy, rx, ry, tilt = 0, stroke = C.lavender, opacity = 0.35, dash, width = 1 }) {
  return h('ellipse', { cx, cy, rx, ry, transform: tilt ? `rotate(${tilt} ${cx} ${cy})` : undefined, stroke, 'stroke-opacity': opacity, 'stroke-width': width, 'stroke-dasharray': dash, fill: 'none' });
}

export { C, P, mix };
