// About panel: Lumi waving from a moonlit desk + verified introduction and four domains.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { C, h, r, doc, kf, writeAtomic, ROOT, mix } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { cardFrame, starfield, TWINKLE_CSS, sparkle, sparkleD, crescentD, flower, leafD, constellation } from '../lib/ornaments.mjs';
import { lumi } from '../lib/lumi.mjs';

const profile = JSON.parse(readFileSync(resolve(ROOT, 'data/profile.json'), 'utf8'));

export function deskLamp(x, y, { flip = false } = {}) {
  const s = flip ? -1 : 1;
  return h('g', { transform: `translate(${x} ${y}) scale(${s} 1)` },
    h('path', { d: 'M-34 0H34', stroke: C.line, 'stroke-width': 0 }),
    h('ellipse', { cx: 0, cy: -3, rx: 22, ry: 5, fill: C.dusk, stroke: C.line, 'stroke-width': 1.4 }),
    h('path', { d: 'M0 -6L14 -62L44 -86', stroke: C.mist, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    h('circle', { cx: 14, cy: -62, r: 4.5, fill: C.blush }),
    h('path', { d: 'M34 -96L66 -70L50 -64L28 -84Z', fill: C.lavender, stroke: C.line, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }),
    h('path', { class: 'lampGlow', d: 'M50 -66L92 4H8L40 -72Z', fill: 'url(#cone)' }),
    h('circle', { cx: 46, cy: -70, r: 4, fill: C.pearl }));
}

export function plant(x, y, s = 1) {
  return h('g', { transform: `translate(${x} ${y}) scale(${s})` },
    h('path', { d: 'M-14 -30H14L10 0H-10Z', fill: C.cosmic, stroke: C.lavender, 'stroke-opacity': 0.7, 'stroke-width': 1.3 }),
    h('path', { d: 'M-16 -30H16', stroke: C.lavender, 'stroke-width': 3, 'stroke-linecap': 'round' }),
    h('g', { class: 'sway2', style: 'transform-origin:0px -30px' },
      h('path', { d: 'M0 -30C-2 -50 2 -66 0 -80', stroke: C.dusk, 'stroke-width': 2 }),
      [[-1, -42, 210], [1, -50, -30], [-1, -60, 200], [1, -68, -40], [0, -78, -90]].map(([sx, yy, a]) => h('path', { d: leafD(0, yy, 18, a), fill: sx ? C.dusk : C.lavender, opacity: 0.95 })),
      flower(0, -84, 1.2, { petal: C.blush, core: C.pearl })));
}

export function buildAbout() {
  const T = createTypesetter('a');
  const W = 1200;
  const introLines = T.wrap(profile.about.intro, { font: 'sans5', size: 19, maxWidth: 700 }).length;
  const H = Math.max(420, Math.round(132 + introLines * 19 * 1.48 + 8 + 50 + 2 * 82 + 22));
  const dy = H - 420;
  const F = cardFrame({ id: 'ab', w: W, h: H, glow: [0.2, 0.3], glow2: [0.95, 0.9] });
  const L = lumi({ id: 'lw', x: 214, y: 344 + dy, scale: 0.86, state: 'hello', seed: 2 });
  const css = [TWINKLE_CSS, L.css,
    kf('lamp', { 0: 'opacity:.75', 50: 'opacity:1', 100: 'opacity:.75' }),
    kf('sw', { 0: 'transform:rotate(-3deg)', 50: 'transform:rotate(3deg)', 100: 'transform:rotate(-3deg)' }),
    '.lampGlow{animation:lamp 5s ease-in-out infinite}',
    '.sway2{animation:sw 7s ease-in-out infinite}',
  ];
  const defs = [F.defs, L.defs,
    h('linearGradient', { id: 'cone', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, 'stop-color': C.pearl, 'stop-opacity': 0.45 }), h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
    h('linearGradient', { id: 'win', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, 'stop-color': C.midnight }), h('stop', { offset: 1, 'stop-color': C.cosmic })),
    h('linearGradient', { id: 'desk', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, 'stop-color': mix('cosmic', 'lavender', 0.4) }), h('stop', { offset: 1, 'stop-color': C.cosmic })),
    h('linearGradient', { id: 'greet', x1: 450, y1: 0, x2: 800, y2: 0, gradientUnits: 'userSpaceOnUse' }, h('stop', { offset: 0, 'stop-color': C.pearl }), h('stop', { offset: 1, 'stop-color': C.blush })),
    h('clipPath', { id: 'arch' }, h('path', { d: 'M100 300V150A114 114 0 0 1 328 150V300Z' })),
    h('radialGradient', { id: 'mh' }, h('stop', { offset: 0, 'stop-color': C.pearl, 'stop-opacity': 0.4 }), h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
  ];

  // left scene: arched window, desk, lamp, plant, Lumi
  const scene0 = [
    h('path', { d: 'M92 304V150A122 122 0 0 1 336 150V304', stroke: C.lavender, 'stroke-opacity': 0.55, 'stroke-width': 2 }),
    h('g', { 'clip-path': 'url(#arch)' },
      h('rect', { x: 100, y: 30, width: 228, height: 280, fill: 'url(#win)' }),
      starfield({ x: 104, y: 40, w: 220, h: 200, count: 26, sparkles: 3, seed: 41 }),
      h('circle', { cx: 270, cy: 104, r: 40, fill: 'url(#mh)' }),
      h('path', { d: crescentD(270, 104, 20, 0.45, -140), fill: C.pearl }),
      h('path', { d: 'M214 40V310M100 170H328', stroke: C.lavender, 'stroke-opacity': 0.3, 'stroke-width': 3 })),
    h('path', { d: 'M100 150A114 114 0 0 1 328 150', stroke: C.blush, 'stroke-opacity': 0.35, 'stroke-width': 1, 'stroke-dasharray': '2 6' }),
    // desk
    h('rect', { x: 58, y: 342, width: 316, height: 14, rx: 5, fill: 'url(#desk)', stroke: C.lavender, 'stroke-opacity': 0.6, 'stroke-width': 1.2 }),
    h('path', { d: 'M78 356V396M354 356V396', stroke: C.dusk, 'stroke-width': 6, 'stroke-linecap': 'round' }),
    deskLamp(88, 342),
    plant(338, 342, 0.9),
    h('g', { transform: 'translate(300 342)' },
      h('rect', { x: -16, y: -12, width: 30, height: 12, rx: 2, fill: C.blush, stroke: C.line, 'stroke-width': 1.2 }),
      h('rect', { x: -14, y: -22, width: 26, height: 10, rx: 2, fill: C.lavender, stroke: C.line, 'stroke-width': 1.2 })),
  ];
  const scene = [h('g', { transform: `translate(0 ${dy})` }, scene0), L.svg];

  // right column text
  const x0 = 452;
  const text = [
    T.path(profile.about.greeting, { font: 'serifI6', size: 46, x: x0, y: 92, fill: 'url(#greet)' }),
  ];
  const intro = T.para(profile.about.intro, { font: 'sans5', size: 19, x: x0, y: 132, maxWidth: 700, lh: 1.48, fill: C.pearl, opacity: 0.9, balance: true });
  text.push(intro.svg);
  const ey = 132 + intro.height + 8;
  const exp = profile.about.experience;
  const ew = T.measure(exp, { font: 'mono5', size: 15 });
  text.push(h('rect', { x: x0, y: ey, width: ew + 50, height: 34, rx: 17, fill: C.cosmic, 'fill-opacity': 0.8, stroke: C.blush, 'stroke-opacity': 0.55 }));
  text.push(h('path', { d: sparkleD(x0 + 20, ey + 17, 6), fill: C.blush }));
  text.push(T.text(exp, { font: 'mono5', size: 15, x: x0 + 36, y: ey + 22, fill: C.rose }));

  // domains 2x2
  const icons = [
    (x, y) => h('g', {}, h('circle', { cx: x, cy: y, r: 7, fill: C.lavender }), h('ellipse', { cx: x, cy: y, rx: 13, ry: 4.2, stroke: C.blush, 'stroke-width': 1.6, transform: `rotate(-20 ${x} ${y})` })),
    (x, y) => h('path', { d: `M${x - 11} ${y + 7}H${x - 4}V${y - 7}H${x + 4}V${y + 2}H${x + 11}`, stroke: C.lavender, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    (x, y) => h('g', {}, h('rect', { x: x - 11, y: y - 8, width: 22, height: 16, rx: 3, stroke: C.lavender, 'stroke-width': 1.8 }), h('path', { d: `M${x - 11} ${y - 3}H${x + 11}`, stroke: C.lavender, 'stroke-width': 1.5 }), h('circle', { cx: x - 7.5, cy: y - 5.5, r: 1, fill: C.blush })),
    (x, y) => h('g', {}, h('path', { d: `M${x - 12} ${y}Q${x} ${y - 11} ${x + 12} ${y}Q${x} ${y + 11} ${x - 12} ${y}Z`, stroke: C.lavender, 'stroke-width': 1.8 }), h('circle', { cx: x, cy: y, r: 4, fill: C.blush })),
  ];
  const ty0 = ey + 50;
  profile.about.domains.forEach((d, i) => {
    const cx = x0 + (i % 2) * 354, cy = ty0 + Math.floor(i / 2) * 82;
    text.push(h('rect', { x: cx, y: cy, width: 342, height: 72, rx: 16, fill: C.midnight, 'fill-opacity': 0.55, stroke: C.lavender, 'stroke-opacity': 0.28 }));
    text.push(h('circle', { cx: cx + 30, cy: cy + 36, r: 19, fill: C.cosmic }));
    text.push(icons[i](cx + 30, cy + 36));
    text.push(T.text(d.title, { font: 'sans7', size: 17, x: cx + 60, y: cy + 29, fill: C.pearl }));
    text.push(T.para(d.detail, { font: 'sans5', size: 14.5, x: cx + 60, y: cy + 50, maxWidth: 266, lh: 1.32, fill: C.mist, balance: true }).svg);
  });

  const deco = [
    constellation([[1040, 44], [1078, 62], [1112, 48], [1140, 76], [1100, 92]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]], { opacity: 0.4, rad: 1.6 }),
    sparkle(1150, 40, 4, { fill: C.rose, class: 'tws' }),
  ];

  defs.push(T.defs());
  const svg = doc({
    w: W, h: H,
    title: `About Diya — ${profile.about.greeting}`,
    desc: `${profile.about.intro} ${profile.about.experience}. Focus areas: ${profile.about.domains.map((d) => `${d.title} (${d.detail})`).join('; ')}. Illustration: Lumi waves hello from a desk in front of a moonlit arched window.`,
    css: css.join(''), defs,
    body: [F.back, h('g', { 'clip-path': F.clip }, starfield({ x: 20, y: 20, w: W - 40, h: H - 40, count: 40, sparkles: 4, seed: 40, avoid: [[440, 50, 730, H - 60], [90, 20, 250, 300 + dy]] })), deco, scene, text, F.front],
  });
  return [writeAtomic('assets/sections/about.svg', svg)];
}
