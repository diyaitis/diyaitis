// Section headings, dividers and navigation pills.
// Headings and dividers sit directly on GitHub's page background, so each ships a dark and a
// light variant (served with <picture> + prefers-color-scheme). Pills carry their own midnight
// body, so a single file reads on both themes.
import { C, h, r, doc, kf, writeAtomic, rng, mix } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { sparkle, sparkleD, crescentD, flower, leafD, TWINKLE_CSS } from '../lib/ornaments.mjs';

const tones = {
  dark: { title: 'url(#tg)', over: C.lavender, line: C.lavender, accent: C.blush, bright: C.pearl, soft: C.mist, g1: C.pearl, g2: C.rose },
  light: { title: C.cosmic, over: mix('cosmic', 'lavender', 0.38), line: mix('lavender', 'cosmic', 0.25), accent: mix('blush', 'cosmic', 0.3), bright: C.cosmic, soft: mix('lavender', 'cosmic', 0.45), g1: C.cosmic, g2: C.cosmic },
};

export const HEADINGS = [
  { id: 'about', over: '01 · ABOUT', title: 'The Engineer Behind the Stars' },
  { id: 'projects', over: '02 · FEATURED PROJECTS', title: 'The Celestial Project Gallery' },
  { id: 'lab', over: '03 · ENGINEERING LAB', title: 'Smaller Orbits, Real Code' },
  { id: 'technology', over: '04 · TECHNOLOGY', title: 'The Skill Atlas' },
  { id: 'activity', over: '05 · ACTIVITY', title: 'The Observatory' },
  { id: 'garden', over: '05 · CONTRIBUTIONS', title: 'The Starlight Garden', small: true },
  { id: 'connect', over: '06 · CONNECT', title: 'Send a Signal' },
];

function heading({ id, over, title, small }, variant) {
  const t = tones[variant];
  const T = createTypesetter('k');
  const W = 1200, H = small ? 112 : 128;
  const size = small ? 40 : 50;
  const cy = small ? 80 : 92;
  const tw = T.measure(title, { font: 'serif6', size });
  const half = tw / 2;
  const css = [TWINKLE_CSS,
    kf('orb', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }),
    `.orbL{animation:orb 14s linear infinite;transform-origin:${r(600 - half - 46)}px ${cy - 14}px}`,
    `.orbR{animation:orb 17s linear infinite reverse;transform-origin:${r(600 + half + 46)}px ${cy - 14}px}`];
  const defs = [
    h('linearGradient', { id: 'tg', x1: 600 - half, y1: 0, x2: 600 + half, y2: 0, gradientUnits: 'userSpaceOnUse' },
      h('stop', { offset: 0, 'stop-color': t.g1 }), h('stop', { offset: 0.5, 'stop-color': t.g2 }), h('stop', { offset: 1, 'stop-color': t.g1 })),
    h('linearGradient', { id: 'll', x1: 80, y1: 0, x2: 600 - half - 70, y2: 0, gradientUnits: 'userSpaceOnUse' },
      h('stop', { offset: 0, 'stop-color': t.line, 'stop-opacity': 0 }), h('stop', { offset: 1, 'stop-color': t.line, 'stop-opacity': 0.85 })),
    h('linearGradient', { id: 'lr', x1: 1120, y1: 0, x2: 600 + half + 70, y2: 0, gradientUnits: 'userSpaceOnUse' },
      h('stop', { offset: 0, 'stop-color': t.line, 'stop-opacity': 0 }), h('stop', { offset: 1, 'stop-color': t.line, 'stop-opacity': 0.85 })),
  ];
  const ly = cy - 14;
  const orbit = (x, cls) => h('g', {},
    h('circle', { cx: x, cy: ly, r: 11, stroke: t.line, 'stroke-opacity': 0.7, 'stroke-width': 1 }),
    h('circle', { cx: x, cy: ly, r: 3.2, fill: t.accent }),
    h('g', { class: cls }, h('circle', { cx: x + 11, cy: ly, r: 2.4, fill: t.bright })));
  const body = [
    T.text(over, { font: 'mono7', size: 15.5, x: 600, y: small ? 30 : 34, anchor: 'middle', fill: t.over, ls: 0.28 }),
    sparkle(600 - T.measure(over, { font: 'mono7', size: 15.5, ls: 0.28 }) / 2 - 18, (small ? 30 : 34) - 5, 4.5, { fill: t.accent }),
    sparkle(600 + T.measure(over, { font: 'mono7', size: 15.5, ls: 0.28 }) / 2 + 14, (small ? 30 : 34) - 5, 4.5, { fill: t.accent }),
    T.path(title, { font: 'serif6', size, x: 600, y: cy, anchor: 'middle', fill: t.title }),
    h('path', { d: `M80 ${ly}H${r(600 - half - 60)}`, stroke: 'url(#ll)', 'stroke-width': 1.3 }),
    h('path', { d: `M${r(600 + half + 60)} ${ly}H1120`, stroke: 'url(#lr)', 'stroke-width': 1.3 }),
    orbit(r(600 - half - 46), 'orbL'),
    orbit(r(600 + half + 46), 'orbR'),
    [0.18, 0.36].map((f, i) => h('circle', { cx: r(80 + (600 - half - 60 - 80) * (0.5 + f)), cy: ly, r: 2, fill: t.accent, class: 'tw', style: `animation-delay:${-i * 1.6}s` })),
    [0.18, 0.36].map((f, i) => h('circle', { cx: r(1120 - (1120 - (600 + half + 60)) * (0.5 + f)), cy: ly, r: 2, fill: t.accent, class: 'tw', style: `animation-delay:${-i * 1.9 - 0.8}s` })),
    sparkle(r(600 - half - 60 - 120), ly - 12, 4, { fill: t.soft, class: 'tws' }),
    sparkle(r(600 + half + 60 + 130), ly + 11, 3.5, { fill: t.soft, class: 'tws', style: 'animation-delay:-2s' }),
  ];
  defs.push(T.defs());
  return doc({ w: W, h: H, title: `${title} (${over.replace(' · ', ': ')})`, desc: `Section heading: ${title}.`, css: css.join(''), defs, body });
}

// ------------------------------------------------------------------ dividers
const DIVIDERS = {
  floral(t) {
    const css = kf('sway', { 0: 'transform:rotate(-4deg)', 50: 'transform:rotate(4deg)', 100: 'transform:rotate(-4deg)' }) + '.sway{animation:sway 8s ease-in-out infinite;transform-origin:600px 36px}';
    const vines = [];
    for (const dir of [-1, 1]) {
      let d = `M${600 + dir * 34} 36`;
      const pts = [];
      for (let i = 1; i <= 20; i++) {
        const x = 600 + dir * (34 + i * 22);
        const y = 36 + Math.sin(i * 0.9) * 5;
        d += `L${r(x)} ${r(y)}`;
        pts.push([x, y, i]);
      }
      vines.push(h('path', { d, stroke: t.line, 'stroke-width': 1.2, 'stroke-opacity': 0.75 }));
      pts.forEach(([x, y, i]) => {
        if (i % 2 === 0 && i < 18) vines.push(h('path', { d: leafD(x, y, 10 - i * 0.3, dir > 0 ? (i % 4 ? -40 : 40) : (i % 4 ? 220 : 140)), fill: t.line, opacity: 0.8 - i * 0.03 }));
        if (i % 5 === 0 && i < 18) vines.push(flower(x, y + (i % 2 ? 6 : -6), 0.75, { petal: t.accent, core: t.bright, opacity: 0.85 }));
      });
    }
    return { css, body: [vines, h('g', { class: 'sway' }, flower(600, 36, 1.9, { petal: t.accent, core: t.bright }), flower(582, 44, 1, { petal: t.line, core: t.bright, rot: 30 }), flower(618, 44, 1, { petal: t.line, core: t.bright, rot: 10 }))] };
  },
  crescent(t) {
    const css = kf('glow', { 0: 'opacity:.35;transform:scale(.9)', 50: 'opacity:.8;transform:scale(1.1)', 100: 'opacity:.35;transform:scale(.9)' }) + '.glow{animation:glow 6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}';
    return { css, defs: [h('radialGradient', { id: 'cg' }, h('stop', { offset: 0, 'stop-color': t.accent, 'stop-opacity': 0.55 }), h('stop', { offset: 1, 'stop-color': t.accent, 'stop-opacity': 0 }))], body: [
      h('circle', { cx: 600, cy: 36, r: 30, fill: 'url(#cg)', class: 'glow' }),
      h('path', { d: crescentD(600, 36, 15, 0.45, -40), fill: t.accent }),
      sparkle(624, 22, 4, { fill: t.bright, class: 'tws' }),
      h('path', { d: 'M160 36H555M645 36H1040', stroke: t.line, 'stroke-width': 1.1, 'stroke-opacity': 0.7, 'stroke-dasharray': '1 0' }),
      [200, 300, 400, 480, 720, 800, 900, 1000].map((x, i) => h('circle', { cx: x, cy: 36, r: i % 2 ? 1.8 : 2.6, fill: i % 3 ? t.line : t.accent, class: 'tw', style: `animation-delay:${-i * 0.7}s` })),
      h('path', { d: crescentD(120, 36, 6, 0.45, -40), fill: t.line, opacity: 0.6 }),
      h('path', { d: crescentD(1080, 36, 6, 0.45, 140), fill: t.line, opacity: 0.6 }),
    ] };
  },
  constellation(t) {
    const rand = rng(21);
    const pts = [];
    for (let i = 0; i < 16; i++) pts.push([140 + i * 61 + rand.range(-14, 14), 36 + rand.range(-16, 16)]);
    const d = 'M' + pts.map(([x, y]) => `${r(x)} ${r(y)}`).join('L');
    const css = kf('cdraw', { 0: 'stroke-dashoffset:1200', 45: 'stroke-dashoffset:0', 85: 'stroke-dashoffset:0;opacity:1', 100: 'stroke-dashoffset:0;opacity:0' }) + '.cdraw{stroke-dasharray:1200;animation:cdraw 14s ease-in-out infinite}';
    return { css, body: [
      h('path', { d, stroke: t.line, 'stroke-width': 1, 'stroke-opacity': 0.3 }),
      h('path', { d, stroke: t.accent, 'stroke-width': 1.2, class: 'cdraw', 'stroke-opacity': 0.85 }),
      pts.map(([x, y], i) => i % 4 === 0 ? sparkle(x, y, 5.5, { fill: t.bright, class: 'tws', style: `animation-delay:${-i * 0.5}s` }) : h('circle', { cx: r(x), cy: r(y), r: 2.2, fill: t.line })),
    ] };
  },
  shooting(t) {
    const css = kf('fly', { 0: 'transform:translateX(0);opacity:0', 6: 'opacity:1', 40: 'transform:translateX(900px);opacity:0', 100: 'transform:translateX(900px);opacity:0' }) + '.fly{animation:fly 9s ease-in infinite}';
    return { css, defs: [h('linearGradient', { id: 'sg', x1: -110, y1: 0, x2: 0, y2: 0, gradientUnits: 'userSpaceOnUse' }, h('stop', { offset: 0, 'stop-color': t.accent, 'stop-opacity': 0 }), h('stop', { offset: 1, 'stop-color': t.bright }))], body: [
      h('path', { d: 'M150 40Q600 24 1050 40', stroke: t.line, 'stroke-width': 1, 'stroke-opacity': 0.5, 'stroke-dasharray': '2 8' }),
      h('g', { transform: 'translate(150 36)' }, h('g', { class: 'fly rm-hide' }, h('path', { d: 'M-110 0H0', stroke: 'url(#sg)', 'stroke-width': 2.2, 'stroke-linecap': 'round' }), h('path', { d: sparkleD(0, 0, 7), fill: t.bright }))),
      sparkle(600, 32, 7, { fill: t.accent }),
      sparkle(150, 40, 3.5, { fill: t.line }), sparkle(1050, 40, 3.5, { fill: t.line }),
    ] };
  },
  orbit(t) {
    const css = kf('o1', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }) + '.o1{animation:o1 16s linear infinite;transform-origin:600px 36px}.o2{animation:o1 24s linear infinite reverse;transform-origin:600px 36px}';
    return { css, body: [
      h('path', { d: 'M120 36H540M660 36H1080', stroke: t.line, 'stroke-width': 1.1, 'stroke-opacity': 0.6 }),
      h('ellipse', { cx: 600, cy: 36, rx: 48, ry: 14, stroke: t.line, 'stroke-opacity': 0.7, transform: 'rotate(-12 600 36)' }),
      h('circle', { cx: 600, cy: 36, r: 9, fill: t.accent }),
      h('circle', { cx: 600, cy: 36, r: 24, stroke: t.line, 'stroke-opacity': 0.35, 'stroke-dasharray': '2 5' }),
      h('g', { class: 'o1' }, h('circle', { cx: 624, cy: 36, r: 3, fill: t.bright })),
      h('g', { class: 'o2' }, h('circle', { cx: 552, cy: 36, r: 2.2, fill: t.line })),
      [160, 260, 360, 460, 740, 840, 940, 1040].map((x, i) => h('circle', { cx: x, cy: 36, r: 3.5 - Math.abs(i - 3.5) * 0.35, stroke: t.line, 'stroke-opacity': 0.7, fill: i % 2 ? 'none' : t.line })),
    ] };
  },
  pixel(t) {
    const px = (x, y, s, fill, cls, d) => {
      const P = [[0, -2], [0, -1], [-1, 0], [0, 0], [1, 0], [0, 1], [0, 2], [-2, 0], [2, 0]];
      return h('g', { class: cls, style: d ? `animation-delay:${d}s` : undefined }, P.map(([a, b]) => h('rect', { x: r(x + a * s - s / 2), y: r(y + b * s - s / 2), width: s, height: s, fill })));
    };
    const css = kf('pblink', { 0: 'opacity:.2', 50: 'opacity:1', 100: 'opacity:.2' }) + '.pb{animation:pblink 2.4s steps(3) infinite}';
    const out = [];
    for (let i = 0; i < 13; i++) {
      const x = 180 + i * 70;
      const big = i === 6;
      out.push(px(x, 36, big ? 6 : 4, big ? t.accent : i % 2 ? t.line : t.soft, 'pb', -(i * 0.37).toFixed(2)));
    }
    return { css, body: [h('g', { 'shape-rendering': 'crispEdges' }, out, [150, 1050].map((x) => h('rect', { x: x - 2, y: 34, width: 4, height: 4, fill: t.line })))] };
  },
  terminal(t, T) {
    const label = '$ cd ./next-orbit';
    const tw = T.measure(label, { font: 'mono5', size: 17 });
    const css = kf('cb', { 0: 'opacity:1', 50: 'opacity:1', 51: 'opacity:0', 100: 'opacity:0' }) + '.cb{animation:cb 1.1s infinite}';
    return { css, body: [
      h('path', { d: `M120 36H${r(600 - tw / 2 - 40)}M${r(600 + tw / 2 + 40)} 36H1080`, stroke: t.line, 'stroke-width': 1.1, 'stroke-opacity': 0.6, 'stroke-dasharray': '6 6' }),
      T.text(label, { font: 'mono5', size: 17, x: 600 - 6, y: 42, anchor: 'middle', fill: t.over }),
      h('rect', { class: 'cb', x: r(600 + tw / 2 - 2), y: 27, width: 9, height: 18, rx: 1, fill: t.accent }),
      h('path', { d: `M${r(600 - tw / 2 - 26)} 28l-8 8l8 8M${r(600 + tw / 2 + 28)} 28l8 8l-8 8`, stroke: t.accent, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    ] };
  },
};

function divider(name, variant) {
  const t = tones[variant];
  const T = createTypesetter('d');
  const out = DIVIDERS[name](t, T);
  return doc({ w: 1200, h: 72, title: '', label: 'Decorative divider', desc: `Decorative ${name} divider.`, css: TWINKLE_CSS + (out.css ?? ''), defs: [out.defs, T.defs()], body: out.body });
}

// ------------------------------------------------------------------ nav pills
const ICONS = {
  about: (c) => h('g', {}, h('path', { d: crescentD(0, 0, 9, 0.45, -40), fill: c.a }), h('path', { d: sparkleD(7, -7, 3.5), fill: c.b })),
  projects: (c) => h('g', {}, h('circle', { r: 6.5, fill: c.a }), h('ellipse', { rx: 11.5, ry: 3.6, stroke: c.b, 'stroke-width': 1.7, transform: 'rotate(-20)' })),
  lab: (c) => h('g', {}, h('path', { d: 'M-3.5 -9H3.5M-2.5 -9V-3L-8 7Q-9 9.5 -6.5 9.5H6.5Q9 9.5 8 7L2.5 -3V-9', stroke: c.a, 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), h('path', { d: 'M-5.5 3.5H5.5L7.5 8H-7.5Z', fill: c.b })),
  technology: (c) => h('g', {}, h('path', { d: 'M-8 6L-2 -7L7 -2L4 8Z', stroke: c.a, 'stroke-width': 1.2, 'stroke-opacity': 0.8 }), [[-8, 6], [-2, -7], [7, -2], [4, 8]].map(([x, y], i) => h('circle', { cx: x, cy: y, r: i === 1 ? 2.8 : 2.1, fill: i === 1 ? c.b : c.a }))),
  activity: (c) => h('path', { d: 'M-10 1H-5L-2 -7L2 8L5 -2L7 1H10', stroke: c.a, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  connect: (c) => h('g', {}, h('path', { d: 'M-9 -1L9 -8L3 9L0 2Z', stroke: c.a, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }), h('path', { d: 'M0 2L9 -8', stroke: c.b, 'stroke-width': 1.5 })),
  linkedin: (c, T) => h('g', {}, h('rect', { x: -10, y: -10, width: 20, height: 20, rx: 5, fill: c.a }), T.text('in', { font: 'sans7', size: 13.5, x: 0.4, y: 5, anchor: 'middle', fill: C.midnight })),
  github: (c) => h('path', { d: 'M-4 -6L-10 0L-4 6M4 -6L10 0L4 6M1.6 -9L-1.6 9', stroke: c.a, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  email: (c) => h('g', {}, h('rect', { x: -10, y: -7, width: 20, height: 14, rx: 2.5, stroke: c.a, 'stroke-width': 1.7 }), h('path', { d: 'M-9 -5.5L0 1.5L9 -5.5', stroke: c.a, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }), h('path', { d: sparkleD(9, 6, 4), fill: c.b })),
};

export const PILLS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Featured Projects' },
  { id: 'lab', label: 'Engineering Lab' },
  { id: 'technology', label: 'Technology' },
  { id: 'activity', label: 'Activity' },
  { id: 'connect', label: 'Connect' },
  { id: 'linkedin', label: 'LinkedIn', social: true },
  { id: 'github', label: 'GitHub', social: true },
  { id: 'email', label: 'Email', social: true },
];

function pill({ id, label, social }) {
  const T = createTypesetter('p');
  const size = 16.5;
  const tw = T.measure(label, { font: 'sans6', size });
  const H = 46, W = Math.ceil(18 + 22 + 10 + tw + 20);
  const c = social ? { a: C.blush, b: C.pearl } : { a: C.lavender, b: C.blush };
  const body = [
    h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: (H - 2) / 2, fill: 'url(#pf)', stroke: social ? C.blush : C.lavender, 'stroke-opacity': 0.75, 'stroke-width': 1.4 }),
    h('rect', { x: 4, y: 4, width: W - 8, height: H - 8, rx: (H - 8) / 2, stroke: C.pearl, 'stroke-opacity': 0.08 }),
    h('g', { transform: `translate(${18 + 11} ${H / 2})` }, ICONS[id](c, T)),
    T.text(label, { font: 'sans6', size, x: 18 + 22 + 10, y: H / 2 + size * 0.36, fill: C.pearl }),
  ];
  const defs = [h('linearGradient', { id: 'pf', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, 'stop-color': C.cosmic }), h('stop', { offset: 1, 'stop-color': C.midnight })), T.defs()];
  return doc({ w: W, h: H, title: label, desc: social ? `${label} link` : `Jump to the ${label} section`, defs, body });
}

export function buildChrome() {
  const files = [];
  for (const hd of HEADINGS) for (const v of ['dark', 'light']) files.push(writeAtomic(`assets/headings/${hd.id}-${v}.svg`, heading(hd, v)));
  for (const name of Object.keys(DIVIDERS)) for (const v of ['dark', 'light']) files.push(writeAtomic(`assets/dividers/${name}-${v}.svg`, divider(name, v)));
  for (const p of PILLS) files.push(writeAtomic(`assets/nav/${p.id}.svg`, pill(p)));
  return files;
}
