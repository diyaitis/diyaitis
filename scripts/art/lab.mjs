// Engineering Lab: compact 580-wide cards (shown two per row, so they render at the same scale
// as the 1200-wide flagship cards). Each has its own tiny animated emblem.
import { C, h, r, doc, kf, writeAtomic, mix } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { cardFrame, starfield, TWINKLE_CSS, sparkleD, chip } from '../lib/ornaments.mjs';
import { projects } from './card.mjs';

const W = 580, H = 268;
const MX = 82, MY = 88; // medallion centre

const ICONS = {
  chart: () => ({
    css: kf('bar', { 0: 'transform:scaleY(.25)', 40: 'transform:scaleY(1)', 80: 'transform:scaleY(1)', 100: 'transform:scaleY(.25)' }) +
      '.bar{animation:bar 4s ease-in-out infinite;transform-box:fill-box;transform-origin:bottom}',
    body: [
      h('path', { d: `M${MX - 26} ${MY + 22}H${MX + 26}`, stroke: C.mist, 'stroke-width': 2, 'stroke-linecap': 'round' }),
      [[-22, 30, C.lavender], [-8, 44, C.blush], [6, 24, C.lavender], [20, 38, C.pearl]].map(([dx, hh, c], i) =>
        h('rect', { x: MX + dx - 5, y: MY + 20 - hh, width: 10, height: hh, rx: 3, fill: c, class: 'bar', style: `animation-delay:${i * 0.25}s` })),
      h('path', { d: `M${MX - 24} ${MY - 6}L${MX - 8} ${MY - 18}L${MX + 6} ${MY - 10}L${MX + 22} ${MY - 26}`, stroke: C.pearl, 'stroke-width': 1.6, 'stroke-dasharray': '3 3', opacity: 0.7 }),
    ],
  }),
  kanban: () => ({
    css: kf('kb', { 0: 'transform:translate(0,0)', 12: 'transform:translate(0,0)', 30: 'transform:translate(20px,4px)', 50: 'transform:translate(20px,4px)', 68: 'transform:translate(40px,0)', 88: 'transform:translate(40px,0)', 100: 'transform:translate(0,0)' }) +
      kf('kbc', { 0: `fill:${C.lavender}`, 50: `fill:${C.lavender}`, 68: `fill:${C.blush}`, 88: `fill:${C.blush}`, 100: `fill:${C.lavender}` }) +
      '.kb{animation:kb 6s ease-in-out infinite}.kbc{animation:kbc 6s ease-in-out infinite}',
    body: [
      [-20, 0, 20].map((dx) => h('rect', { x: MX + dx - 9, y: MY - 24, width: 18, height: 48, rx: 4, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.45 })),
      h('rect', { x: MX - 26, y: MY + 2, width: 12, height: 8, rx: 2, fill: C.dusk }),
      h('rect', { x: MX - 6, y: MY + 12, width: 12, height: 8, rx: 2, fill: C.dusk }),
      h('rect', { x: MX + 14, y: MY + 10, width: 12, height: 8, rx: 2, fill: C.dusk }),
      h('g', { class: 'kb rm-hide' }, h('rect', { x: MX - 26, y: MY - 16, width: 12, height: 10, rx: 2, class: 'kbc', fill: C.lavender })),
      h('rect', { class: 'rm-show', style: 'display:none', x: MX + 14, y: MY - 16, width: 12, height: 10, rx: 2, fill: C.blush }),
    ],
  }),
  book: () => ({
    css: kf('pg', { 0: 'transform:scaleX(1)', 45: 'transform:scaleX(-1)', 100: 'transform:scaleX(-1)' }) +
      `.pg{animation:pg 3.2s cubic-bezier(.5,0,.3,1) infinite;transform-origin:${MX}px ${MY}px}`,
    body: [
      h('path', { d: `M${MX} ${MY - 16}Q${MX - 14} ${MY - 24} ${MX - 30} ${MY - 20}V${MY + 20}Q${MX - 14} ${MY + 16} ${MX} ${MY + 22}Z`, fill: C.pearl }),
      h('path', { d: `M${MX} ${MY - 16}Q${MX + 14} ${MY - 24} ${MX + 30} ${MY - 20}V${MY + 20}Q${MX + 14} ${MY + 16} ${MX} ${MY + 22}Z`, fill: C.pearl }),
      [-8, 0, 8].map((dy) => h('path', { d: `M${MX - 24} ${MY + dy - 4}q10 -3 18 0M${MX + 6} ${MY + dy - 4}q10 -3 18 0`, stroke: C.dusk, 'stroke-width': 1.4 })),
      h('path', { class: 'pg rm-hide', d: `M${MX} ${MY - 16}Q${MX + 12} ${MY - 22} ${MX + 26} ${MY - 18}V${MY + 18}Q${MX + 12} ${MY + 14} ${MX} ${MY + 20}Z`, fill: C.blush, opacity: 0.9 }),
      h('path', { d: `M${MX} ${MY - 16}V${MY + 22}`, stroke: C.dusk, 'stroke-width': 1.4 }),
    ],
  }),
  calendar: () => {
    const cells = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
      const k = j * 5 + i;
      cells.push(h('rect', { x: MX - 25 + i * 10.5, y: MY - 6 + j * 10, width: 8, height: 7, rx: 1.6, fill: C.dusk }));
      if (k >= 3 && k <= 10) cells.push(h('rect', { x: MX - 25 + i * 10.5, y: MY - 6 + j * 10, width: 8, height: 7, rx: 1.6, fill: k === 3 || k === 10 ? C.blush : C.lavender, class: 'cr', style: `animation-delay:${r((k - 3) * 0.18, 2)}s` }));
    }
    return {
      css: kf('cr', { 0: 'opacity:0', 10: 'opacity:1', 70: 'opacity:1', 85: 'opacity:0', 100: 'opacity:0' }) + '.cr{animation:cr 5s ease-in-out infinite}',
      body: [
        h('rect', { x: MX - 30, y: MY - 26, width: 60, height: 54, rx: 8, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.6 }),
        h('path', { d: `M${MX - 30} ${MY - 12}H${MX + 30}`, stroke: C.lavender, 'stroke-opacity': 0.6 }),
        h('path', { d: `M${MX - 16} ${MY - 31}v9M${MX + 16} ${MY - 31}v9`, stroke: C.blush, 'stroke-width': 3, 'stroke-linecap': 'round' }),
        cells,
      ],
    };
  },
  tag: () => ({
    css: kf('sw', { 0: 'transform:rotate(-8deg)', 50: 'transform:rotate(8deg)', 100: 'transform:rotate(-8deg)' }) +
      kf('bell', { 0: 'opacity:0;transform:scale(.6)', 55: 'opacity:0;transform:scale(.6)', 62: 'opacity:1;transform:scale(1.15)', 90: 'opacity:1;transform:scale(1)', 100: 'opacity:0;transform:scale(.6)' }) +
      `.sw{animation:sw 3.4s ease-in-out infinite;transform-origin:${MX - 14}px ${MY - 22}px}.bell{animation:bell 6.8s ease-out infinite;transform-box:fill-box;transform-origin:center}`,
    body: [
      h('g', { class: 'sw' },
        h('path', { d: `M${MX - 14} ${MY - 22}L${MX + 12} ${MY - 22}L${MX + 26} ${MY + 4}L${MX + 4} ${MY + 26}L${MX - 22} ${MY}Z`, fill: C.lavender, stroke: C.pearl, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }),
        h('circle', { cx: MX - 6, cy: MY - 12, r: 3.2, fill: C.midnight }),
        h('path', { d: `M${MX - 2} ${MY + 8}l6 -6M${MX + 6} ${MY + 12}l8 -8`, stroke: C.midnight, 'stroke-width': 2, 'stroke-linecap': 'round' })),
      h('g', { class: 'bell rm-hide' }, h('circle', { cx: MX + 24, cy: MY - 22, r: 10, fill: C.blush }), h('path', { d: `M${MX + 24} ${MY - 27}v6M${MX + 24} ${MY - 18}v.5`, stroke: C.midnight, 'stroke-width': 2.4, 'stroke-linecap': 'round' })),
    ],
  }),
  pipeline: () => {
    const funnel = `M${MX - 28} ${MY - 24}H${MX + 28}L${MX + 8} ${MY + 2}V${MY + 20}H${MX - 8}V${MY + 2}Z`;
    const dots = [[-20, C.blush], [0, C.lavender], [20, C.pearl]].map(([dx, c], i) =>
      h('circle', { r: 3.4, fill: c, class: 'rm-hide' }, h('animateMotion', { dur: '3s', begin: `${-i}s`, repeatCount: 'indefinite', path: `M${MX + dx} ${MY - 36}L${MX + dx} ${MY - 20}L${MX} ${MY + 4}L${MX} ${MY + 30}` })));
    return {
      css: '',
      body: [h('path', { d: funnel, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.7, 'stroke-linejoin': 'round' }), h('path', { d: `M${MX - 18} ${MY - 12}H${MX + 18}`, stroke: C.lavender, 'stroke-opacity': 0.4, 'stroke-dasharray': '2 3' }), dots,
        h('rect', { x: MX - 14, y: MY + 24, width: 28, height: 8, rx: 3, fill: C.blush, opacity: 0.85 })],
    };
  },
  leads: () => ({
    css: kf('ring', { 0: 'transform:rotate(0)', 5: 'transform:rotate(14deg)', 10: 'transform:rotate(-12deg)', 15: 'transform:rotate(8deg)', 20: 'transform:rotate(0)', 100: 'transform:rotate(0)' }) +
      kf('tl', { 0: 'opacity:.3', 50: 'opacity:1', 100: 'opacity:.3' }) +
      `.ring{animation:ring 4s ease-in-out infinite;transform-origin:${MX + 18}px ${MY - 26}px}.tl{animation:tl 3s ease-in-out infinite}`,
    body: [
      h('rect', { x: MX - 30, y: MY - 22, width: 44, height: 48, rx: 7, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.6 }),
      h('circle', { cx: MX - 18, cy: MY - 9, r: 6, fill: C.lavender }),
      h('path', { d: `M${MX - 8} ${MY - 12}h16M${MX - 8} ${MY - 6}h10`, stroke: C.mist, 'stroke-width': 2, 'stroke-linecap': 'round' }),
      h('path', { d: `M${MX - 22} ${MY + 4}V${MY + 20}`, stroke: C.lavender, 'stroke-opacity': 0.5 }),
      [6, 18].map((dy, i) => h('g', {}, h('circle', { cx: MX - 22, cy: MY + dy, r: 2.6, fill: C.blush, class: 'tl', style: `animation-delay:${i * 0.8}s` }), h('path', { d: `M${MX - 14} ${MY + dy}h${18 - i * 6}`, stroke: C.mist, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.7 }))),
      h('g', { class: 'ring' }, h('path', { d: `M${MX + 18} ${MY - 34}q-9 0 -9 10v6l-3 4h24l-3 -4v-6q0 -10 -9 -10z`, fill: C.blush }), h('circle', { cx: MX + 18, cy: MY - 12, r: 2.6, fill: C.blush })),
    ],
  }),
  threads: () => {
    const lanes = [-16, 0, 16];
    return {
      css: kf('lk', { 0: 'transform:translateY(0)', 40: 'transform:translateY(0)', 50: 'transform:translateY(-4px)', 90: 'transform:translateY(-4px)', 100: 'transform:translateY(0)' }) +
        `.lk{animation:lk 4s ease-in-out infinite}`,
      body: [
        lanes.map((dy) => h('path', { d: `M${MX - 32} ${MY + dy}H${MX + 32}`, stroke: C.lavender, 'stroke-opacity': 0.45, 'stroke-dasharray': '3 4' })),
        lanes.map((dy, i) => h('circle', { r: 4, fill: [C.blush, C.pearl, C.lavender][i], class: 'rm-hide' },
          h('animateMotion', { dur: `${2.4 + i * 0.7}s`, repeatCount: 'indefinite', path: `M${MX - 32} ${MY + dy}H${MX + 32}`, begin: `${-i * 0.5}s` }))),
        h('rect', { x: MX - 9, y: MY - 30, width: 18, height: 14, rx: 3, fill: C.blush }),
        h('path', { class: 'lk', d: `M${MX - 5} ${MY - 30}v-5a5 5 0 0 1 10 0v5`, stroke: C.blush, 'stroke-width': 2.4 }),
        h('circle', { cx: MX, cy: MY - 23, r: 2, fill: C.midnight }),
      ],
    };
  },
};

export function buildLab() {
  const out = [];
  projects.lab.forEach((p, idx) => {
    const T = createTypesetter('b');
    const F = cardFrame({ id: 'lc', w: W, h: H, rad: 24, glow: [0.9, 0.1], glow2: [0.05, 0.95] });
    const icon = ICONS[p.icon]();
    const css = [TWINKLE_CSS, icon.css,
      kf('mring', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }),
      `.mring{animation:mring 24s linear infinite;transform-origin:${MX}px ${MY}px}`];
    const body = [h('g', { 'clip-path': F.clip }, starfield({ x: 16, y: 14, w: W - 32, h: 60, count: 16, sparkles: 2, seed: 50 + idx, maxR: 1.3, avoid: [[30, 30, 520, 100]] }))];
    // medallion
    body.push(h('circle', { cx: MX, cy: MY, r: 50, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.5 }));
    body.push(h('g', { class: 'mring' }, h('circle', { cx: MX, cy: MY, r: 58, stroke: C.lavender, 'stroke-opacity': 0.3, 'stroke-dasharray': '1.5 6' }), h('circle', { cx: MX + 58, cy: MY, r: 3.4, fill: C.blush })));
    body.push(icon.body);
    // heading block
    const hx = 160;
    body.push(T.text(p.kind.toUpperCase(), { font: 'mono7', size: 14, x: hx, y: 62, fill: C.lavender, ls: 0.14 }));
    let ts = 32;
    while (T.measure(p.name, { font: 'serif6', size: ts }) > W - hx - 34) ts -= 0.5;
    body.push(T.text(p.name, { font: 'serif6', size: ts, x: hx, y: 104, fill: C.pearl }));
    if (p.note) body.push(T.text('Diya’s example in a forked cookbook', { font: 'sans5', size: 14, x: hx, y: 128, fill: C.mist, opacity: 0.85 }));
    body.push(h('path', { d: `M${W - 44} 58l10 -10M${W - 42} 48h8v8`, stroke: C.blush, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    // description
    let ds = 17.5, desc;
    for (;;) {
      desc = T.para(p.description, { font: 'sans5', size: ds, x: 34, y: 172, maxWidth: W - 68, lh: 1.42, fill: C.mist, balance: true });
      if (desc.lines.length <= 2) break;
      ds -= 0.25;
      if (ds < 16) throw new Error(`Lab description too long: ${p.id}`);
    }
    body.push(desc.svg);
    // stack chips
    let x = 34, cs = 14;
    const widths = () => p.stack.map((s) => T.measure(s, { font: 'mono5', size: cs }) + 20);
    while (widths().reduce((a, b) => a + b + 6, -6) > W - 68) { cs -= 0.25; if (cs < 13) throw new Error(`Lab chips overflow: ${p.id}`); }
    p.stack.forEach((s) => { const c = chip(T, s, { x, y: 216, size: cs, padX: 10, height: 28 }); body.push(c.svg); x += c.width + 6; });
    const defs = [F.defs, T.defs()];
    const descText = `${p.kind}: ${p.name}. ${p.description} Stack: ${p.stack.join(', ')}.${p.note ? ' ' + p.note : ''}`;
    out.push(writeAtomic(`assets/lab/${p.id}.svg`, doc({ w: W, h: H, title: `${p.name} (lab project)`, desc: descText, css: css.join(''), defs, body: [F.back, body, F.front] })));
  });
  return out;
}
