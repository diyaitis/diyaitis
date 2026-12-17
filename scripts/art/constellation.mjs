// Portfolio constellation: every public project as a star, grouped into four engineering domains.
// It maps breadth of work; the projects are independent (the artwork says so explicitly).
import { C, h, r, doc, kf, writeAtomic, polar, rng } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { cardFrame, starfield, TWINKLE_CSS, sparkle, sparkleD } from '../lib/ornaments.mjs';
import { lumi } from '../lib/lumi.mjs';
import { projects } from './card.mjs';
import { cycleCss } from './viz.mjs';

const PATTERNS = {
  2: [[-66, -22], [62, 30]],
  3: [[-78, -30], [70, -36], [-4, 48]],
  5: [[-98, -34], [6, -64], [102, -20], [58, 52], [-62, 50]],
};
const SHORT = {
  'Resume Screening OpenEnv': 'Resume OpenEnv',
  'Purplle Store Intelligence': 'Purplle Store Intel',
  'Carbonflow ESG Platform': 'Carbonflow ESG',
  'Personal Book Manager': 'Book Manager',
  'Wall Calendar Component': 'Wall Calendar',
  'Finance Dashboard API': 'Finance API',
  'Solari Price Watcher': 'Price Watcher',
  'Deepfake Data Pipeline': 'Deepfake Pipeline',
  'Java Concurrency Lab': 'Java Concurrency',
  'EVE Diagnostics Booking': 'EVE Diagnostics',
  'Lenny Growth Assistant': 'Lenny Growth Assistant',
};

export function buildConstellation() {
  const T = createTypesetter('n');
  const W = 1200, H = 610;
  const F = cardFrame({ id: 'cn', w: W, h: H, glow: [0.5, 0.55], glow2: [0.9, 0.1] });
  const core = [600, 356];
  const centers = { ai: [300, 244], backend: [900, 244], fullstack: [300, 462], data: [900, 462] };
  const titles = Object.fromEntries(projects.clusters.map((c) => [c.id, c.title]));
  const all = [
    ...projects.flagships.map((p) => ({ name: p.name, cluster: p.cluster, flag: true })),
    ...projects.lab.map((p) => ({ name: p.name, cluster: p.cluster, flag: false })),
  ];
  const css = [TWINKLE_CSS,
    kf('spin', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }),
    kf('gl', { 0: 'opacity:.07', 50: 'opacity:.26', 100: 'opacity:.07' }),
    '.gl{animation:gl 5s ease-in-out infinite}',
    kf('cd', { 0: 'stroke-dashoffset:600', 35: 'stroke-dashoffset:0', 90: 'stroke-dashoffset:0;opacity:1', 100: 'stroke-dashoffset:0;opacity:.2' }),
    `.core1{animation:spin 40s linear infinite;transform-origin:${core[0]}px ${core[1]}px}`,
    `.core2{animation:spin 26s linear infinite reverse;transform-origin:${core[0]}px ${core[1]}px}`,
    '.cd{stroke-dasharray:600;animation:cd 12s ease-in-out infinite}',
    cycleCss('dom', 4, 16, { on: 'opacity:1', off: 'opacity:.35' }),
  ];
  const L = lumi({ id: 'li', x: 1096, y: 586, scale: 0.5, state: 'inspect', seed: 3 });
  css.push(L.css);
  const defs = [F.defs, L.defs,
    h('radialGradient', { id: 'neb' }, h('stop', { offset: 0, 'stop-color': C.lavender, 'stop-opacity': 0.28 }), h('stop', { offset: 0.6, 'stop-color': C.cosmic, 'stop-opacity': 0.2 }), h('stop', { offset: 1, 'stop-color': C.cosmic, 'stop-opacity': 0 })),
    h('radialGradient', { id: 'nebB' }, h('stop', { offset: 0, 'stop-color': C.blush, 'stop-opacity': 0.22 }), h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
    h('radialGradient', { id: 'coreG' }, h('stop', { offset: 0, 'stop-color': C.pearl }), h('stop', { offset: 0.35, 'stop-color': C.blush }), h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
  ];
  const body = [];
  body.push(h('g', { 'clip-path': F.clip }, starfield({ x: 20, y: 20, w: W - 40, h: H - 40, count: 90, sparkles: 8, seed: 77, maxR: 1.6, avoid: [[300, 30, 600, 80], [40, 36, 200, 56]] })));

  // title
  body.push(T.path('Portfolio Constellation', { font: 'serif6', size: 38, x: 600, y: 70, anchor: 'middle', fill: C.pearl }));
  body.push(T.text('Each star is a public repository, grouped by engineering domain. Independent projects, not one system.', { font: 'sans5', size: 15, x: 600, y: 100, anchor: 'middle', fill: C.mist }));

  // core
  body.push(h('circle', { cx: core[0], cy: core[1], r: 70, fill: 'url(#coreG)', opacity: 0.35 }));
  body.push(h('g', { class: 'core1' }, h('circle', { cx: core[0], cy: core[1], r: 54, stroke: C.lavender, 'stroke-opacity': 0.4, 'stroke-dasharray': '2 6' }), h('circle', { cx: core[0] + 54, cy: core[1], r: 3.2, fill: C.blush })));
  body.push(h('g', { class: 'core2' }, h('ellipse', { cx: core[0], cy: core[1], rx: 82, ry: 24, stroke: C.blush, 'stroke-opacity': 0.3 }), h('circle', { cx: core[0] - 82, cy: core[1], r: 2.6, fill: C.pearl })));
  body.push(h('path', { d: sparkleD(core[0], core[1], 22, 0.2), fill: C.pearl }));
  body.push(T.path('DIYA', { font: 'serif7', size: 24, x: core[0], y: core[1] + 50, anchor: 'middle', fill: C.pearl, ls: 0.2 }));
  body.push(T.text('ENGINEERING PORTFOLIO', { font: 'mono7', size: 11.5, x: core[0], y: core[1] + 68, anchor: 'middle', fill: C.lavender, ls: 0.2 }));

  const clusterIds = ['ai', 'backend', 'fullstack', 'data'];
  clusterIds.forEach((cid, ci) => {
    const [cx, cy] = centers[cid];
    const members = all.filter((p) => p.cluster === cid);
    const pat = PATTERNS[members.length];
    if (!pat) throw new Error(`No layout pattern for ${members.length} stars in ${cid}`);
    const stars = members.map((m, i) => ({ ...m, x: cx + pat[i][0], y: cy + pat[i][1] }));
    // domain nebula (periodically illuminated)
    body.push(h('g', { class: `dom${ci}` },
      h('ellipse', { cx, cy, rx: 160, ry: 92, fill: ci % 2 ? 'url(#nebB)' : 'url(#neb)' }),
      h('ellipse', { cx, cy, rx: 150, ry: 84, stroke: C.lavender, 'stroke-opacity': 0.16, 'stroke-dasharray': '1 7' })));
    // link to core (portfolio relationship only)
    const [lx, ly] = [cx + (core[0] - cx) * 0.42, cy + (core[1] - cy) * 0.42];
    body.push(h('path', { d: `M${core[0]} ${core[1]}L${r(lx)} ${r(ly)}`, stroke: C.lavender, 'stroke-opacity': 0.22, 'stroke-dasharray': '2 6' }));
    // constellation lines between members (sequential drawing)
    const d = 'M' + stars.map((s) => `${r(s.x)} ${r(s.y)}`).join('L') + (stars.length > 2 ? 'Z' : '');
    body.push(h('path', { d, stroke: C.lavender, 'stroke-opacity': 0.25, 'stroke-width': 1 }));
    body.push(h('path', { d, stroke: C.blush, 'stroke-opacity': 0.8, 'stroke-width': 1.2, class: 'cd', style: `animation-delay:${-ci * 3}s` }));
    // cluster label
    const above = cy < core[1];
    const lyy = above ? cy - 108 : cy + 118;
    const title = titles[cid].toUpperCase();
    body.push(T.text(title, { font: 'mono7', size: 13.5, x: cx, y: lyy, anchor: 'middle', fill: C.lavender, ls: 0.2 }));
    const tw = T.measure(title, { font: 'mono7', size: 13.5, ls: 0.2 });
    body.push(sparkle(cx - tw / 2 - 14, lyy - 5, 4, { fill: C.blush }), sparkle(cx + tw / 2 + 12, lyy - 5, 4, { fill: C.blush }));
    // stars + labels
    stars.forEach((s, i) => {
      const R = s.flag ? 9 : 5.5;
      body.push(h('circle', { cx: r(s.x), cy: r(s.y), r: R * 2.1, fill: s.flag ? C.blush : C.lavender, opacity: 0.16, class: 'gl', style: `animation-delay:${-(i + ci) * 0.9}s;animation-duration:${4 + (i % 3)}s` }));
      body.push(h('path', { d: sparkleD(s.x, s.y, R * 1.25, 0.24), fill: s.flag ? C.pearl : C.mist }));
      const label = SHORT[s.name] ?? s.name;
      const below = s.y >= cy - 10;
      body.push(T.text(label, { font: s.flag ? 'sans7' : 'sans5', size: s.flag ? 15 : 13.5, x: s.x, y: s.y + (below ? R + 20 : -R - 11), anchor: 'middle', fill: s.flag ? C.pearl : C.mist }));
    });
  });
  // legend
  body.push(h('path', { d: sparkleD(58, 52, 9, 0.24), fill: C.pearl }), T.text('flagship project', { font: 'sans5', size: 13, x: 76, y: 56.5, fill: C.mist }));
  body.push(h('path', { d: sparkleD(58, 78, 6, 0.24), fill: C.mist }), T.text('engineering lab project', { font: 'sans5', size: 13, x: 76, y: 82.5, fill: C.mist }));
  body.push(L.svg);

  defs.push(T.defs());
  const desc = `Constellation map of ${all.length} public projects in four domains. ` +
    clusterIds.map((cid) => `${titles[cid]}: ${all.filter((p) => p.cluster === cid).map((p) => p.name).join(', ')}`).join('. ') +
    '. Lines show grouping only; the projects are independent. Lumi inspects the map with a magnifying glass.';
  return [writeAtomic('assets/sections/constellation.svg', doc({ w: W, h: H, title: 'Portfolio Constellation', desc, css: css.join(''), defs, body: [F.back, body, F.front] }))];
}
