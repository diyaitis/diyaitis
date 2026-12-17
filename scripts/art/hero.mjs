// Cinematic hero: identity typography on the left, Lumi's floating observatory on the right.
import { C, h, r, doc, kf, writeAtomic, rng, polar, mix } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { starfield, TWINKLE_CSS, sparkle, sparkleD, crescentD, shootingStar, vine, flower, constellation, orbitRing } from '../lib/ornaments.mjs';
import { lumi } from '../lib/lumi.mjs';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from '../lib/svg.mjs';

const profile = JSON.parse(readFileSync(resolve(ROOT, 'data/profile.json'), 'utf8'));
const W = 1200, H = 420;

/** Typing sequence: one cover + cursor sweeps over whichever phrase is visible. */
function typing(T, phrases, { x, y, size, font = 'mono5' }) {
  const typeMs = 72, delMs = 28, hold = 1900, gap = 450;
  const slots = phrases.map((p) => p.length * typeMs + hold + p.length * delMs + gap);
  const total = slots.reduce((a, b) => a + b, 0);
  const pct = (ms) => r((ms / total) * 100, 3);
  const frames = {};
  const vis = phrases.map(() => ({}));
  let t = 0;
  const maxW = Math.max(...phrases.map((p) => T.measure(p, { font, size })));
  phrases.forEach((p, i) => {
    const prefix = (n) => T.measure(p.slice(0, n), { font, size });
    vis[i][pct(t)] = 'opacity:1';
    for (let n = 0; n <= p.length; n++) frames[pct(t + n * typeMs)] = `transform:translateX(${r(prefix(n), 1)}px)`;
    const delStart = t + p.length * typeMs + hold;
    for (let n = p.length; n >= 0; n--) frames[pct(delStart + (p.length - n) * delMs)] = `transform:translateX(${r(prefix(n), 1)}px)`;
    const end = t + slots[i];
    vis[i][pct(end - gap * 0.5)] = 'opacity:0';
    t = end;
  });
  frames[100] = 'transform:translateX(0px)';
  let css = `@keyframes tcov{${Object.entries(frames).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}%{${v}}`).join('')}}`;
  css += `.tcov{animation:tcov ${total}ms step-end infinite}`;
  phrases.forEach((_, i) => {
    const f = { 0: 'opacity:0', ...vis[i], 100: 'opacity:0' };
    css += `@keyframes ph${i}{${Object.entries(f).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}%{${v}}`).join('')}}`;
    css += `.ph${i}{animation:ph${i} ${total}ms step-end infinite}`;
  });
  css += kf('cur', { 0: 'opacity:1', 50: 'opacity:1', 51: 'opacity:0', 100: 'opacity:0' }) + '.cur{animation:cur 1.05s infinite}';
  const texts = phrases.map((p, i) => T.text(p, { font, size, x, y, fill: C.rose, cls: `ph${i}`, opacity: i === 0 ? 1 : 0 }));
  const cover = h('g', { class: 'tcov rm-hide' },
    h('rect', { x, y: y - size * 1.1, width: maxW + 30, height: size * 1.5, fill: C.ink }),
    h('rect', { class: 'cur', x: x + 1, y: y - size * 0.92, width: 2.6, height: size * 1.15, rx: 1, fill: C.blush }));
  const restCursor = h('rect', { class: 'rm-show', x: x + T.measure(phrases[0], { font, size }) + 4, y: y - size * 0.92, width: 2.6, height: size * 1.15, rx: 1, fill: C.blush });
  return { css, svg: h('g', {}, texts, cover, restCursor) };
}

function telescope(x, y) {
  return h('g', { transform: `translate(${x} ${y})` },
    h('path', { d: 'M0 0L-16 30M0 0L14 30M0 0V31', stroke: C.dusk, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    h('g', { transform: 'rotate(-38)' },
      h('rect', { x: -14, y: -8, width: 62, height: 16, rx: 6, fill: 'url(#tube)', stroke: C.line, 'stroke-width': 1.6 }),
      h('rect', { x: 44, y: -11, width: 10, height: 22, rx: 3, fill: C.lavender, stroke: C.line, 'stroke-width': 1.4 }),
      h('rect', { x: -22, y: -5, width: 10, height: 10, rx: 2, fill: C.dusk, stroke: C.line, 'stroke-width': 1.2 }),
      h('path', { d: 'M8 -8V8M24 -8V8', stroke: C.blush, 'stroke-width': 1.6, opacity: 0.8 })),
    h('circle', { r: 3.4, fill: C.blush }));
}

function bookStack(x, y) {
  const b = (dx, dy, w, hgt, fill, rot = 0) => h('rect', { x: dx - w / 2, y: dy - hgt, width: w, height: hgt, rx: 2.5, fill, stroke: C.line, 'stroke-width': 1.3, transform: rot ? `rotate(${rot} ${dx} ${dy})` : undefined });
  return h('g', { transform: `translate(${x} ${y})` },
    b(0, 0, 46, 11, C.cosmic), b(2, -11, 40, 10, C.blush), b(-1, -21, 44, 10, C.lavender, -3),
    h('path', { d: 'M-18 -5.5H16M-15 -16H18M-19 -26.5H17', stroke: C.pearl, 'stroke-width': 1, opacity: 0.5 }),
    // potted celestial flower on top
    h('path', { d: 'M-9 -31H9L6 -46H-6Z', fill: C.dusk, stroke: C.line, 'stroke-width': 1.3, transform: 'translate(0 0) scale(1 -1) translate(0 77)' }),
    h('path', { d: 'M0 -46C-2 -58 -1 -66 2 -74M0 -54C-8 -58 -12 -62 -14 -68M1 -60C8 -63 12 -68 13 -72', stroke: C.dusk, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    flower(2, -76, 1.15, { petal: C.blush, core: C.pearl }),
    flower(-14, -70, 0.8, { petal: C.rose, core: C.pearl, rot: 20 }),
    flower(13, -74, 0.75, { petal: C.lavender, core: C.pearl, rot: 40 }));
}

export function buildHero() {
  const out = [];
  for (const mode of ['animated', 'static']) {
    const T = createTypesetter('h');
    const css = [];
    const defs = [];
    const body = [];

    // ---- sky
    defs.push(
      h('linearGradient', { id: 'sky', x1: 0, y1: 0, x2: 0.3, y2: 1 },
        h('stop', { offset: 0, 'stop-color': C.midnight }),
        h('stop', { offset: 0.62, 'stop-color': mix('midnight', 'cosmic', 0.5) }),
        h('stop', { offset: 1, 'stop-color': C.cosmic })),
      h('radialGradient', { id: 'neb1', cx: 0.76, cy: 0.42, r: 0.42 },
        h('stop', { offset: 0, 'stop-color': C.lavender, 'stop-opacity': 0.34 }),
        h('stop', { offset: 0.55, 'stop-color': C.cosmic, 'stop-opacity': 0.25 }),
        h('stop', { offset: 1, 'stop-color': C.cosmic, 'stop-opacity': 0 })),
      h('radialGradient', { id: 'neb2', cx: 0.95, cy: 0.95, r: 0.4 },
        h('stop', { offset: 0, 'stop-color': C.blush, 'stop-opacity': 0.26 }),
        h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
      h('radialGradient', { id: 'neb3', cx: 0.12, cy: 0.1, r: 0.45 },
        h('stop', { offset: 0, 'stop-color': C.cosmic, 'stop-opacity': 0.9 }),
        h('stop', { offset: 1, 'stop-color': C.cosmic, 'stop-opacity': 0 })),
      h('radialGradient', { id: 'halo', cx: 0.5, cy: 0.5, r: 0.5 },
        h('stop', { offset: 0, 'stop-color': C.pearl, 'stop-opacity': 0.42 }),
        h('stop', { offset: 0.45, 'stop-color': C.blush, 'stop-opacity': 0.14 }),
        h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
      h('linearGradient', { id: 'moon', x1: 0.2, y1: 0, x2: 0.8, y2: 1 },
        h('stop', { offset: 0, 'stop-color': C.pearl }),
        h('stop', { offset: 0.6, 'stop-color': C.rose }),
        h('stop', { offset: 1, 'stop-color': C.blush })),
      h('linearGradient', { id: 'name', x1: 0, y1: 0, x2: 1, y2: 0.4 },
        h('stop', { offset: 0, 'stop-color': C.pearl }),
        h('stop', { offset: 0.55, 'stop-color': C.rose }),
        h('stop', { offset: 1, 'stop-color': C.lavender })),
      h('linearGradient', { id: 'rule', x1: 64, y1: 0, x2: 470, y2: 0, gradientUnits: 'userSpaceOnUse' },
        h('stop', { offset: 0, 'stop-color': C.blush, 'stop-opacity': 0.9 }),
        h('stop', { offset: 1, 'stop-color': C.lavender, 'stop-opacity': 0 })),
      h('linearGradient', { id: 'tube', x1: 0, y1: 0, x2: 0, y2: 1 },
        h('stop', { offset: 0, 'stop-color': C.furLight }),
        h('stop', { offset: 1, 'stop-color': C.furDeep })),
      h('linearGradient', { id: 'stone', x1: 0, y1: 0, x2: 0, y2: 1 },
        h('stop', { offset: 0, 'stop-color': mix('cosmic', 'lavender', 0.45) }),
        h('stop', { offset: 1, 'stop-color': C.cosmic })),
      h('linearGradient', { id: 'stoneFace', x1: 0, y1: 0, x2: 0, y2: 1 },
        h('stop', { offset: 0, 'stop-color': C.cosmic }),
        h('stop', { offset: 1, 'stop-color': C.midnight, 'stop-opacity': 0 })),
      h('radialGradient', { id: 'disc', cx: 0.5, cy: 0.5, r: 0.5 },
        h('stop', { offset: 0, 'stop-color': C.cosmic, 'stop-opacity': 0.85 }),
        h('stop', { offset: 0.7, 'stop-color': C.cosmic, 'stop-opacity': 0.35 }),
        h('stop', { offset: 1, 'stop-color': C.cosmic, 'stop-opacity': 0 })),
      h('radialGradient', { id: 'planet', cx: 0.35, cy: 0.3, r: 0.75 },
        h('stop', { offset: 0, 'stop-color': C.pearl }),
        h('stop', { offset: 0.45, 'stop-color': C.lavender }),
        h('stop', { offset: 1, 'stop-color': C.cosmic })),
      h('radialGradient', { id: 'planet2', cx: 0.35, cy: 0.3, r: 0.75 },
        h('stop', { offset: 0, 'stop-color': C.pearl }),
        h('stop', { offset: 0.5, 'stop-color': C.blush }),
        h('stop', { offset: 1, 'stop-color': C.cosmic })),
      h('clipPath', { id: 'frame' }, h('rect', { x: 0, y: 0, width: W, height: H, rx: 30 })),
    );
    css.push(TWINKLE_CSS,
      kf('breathe', { 0: 'opacity:.75', 50: 'opacity:1', 100: 'opacity:.75' }),
      kf('halo', { 0: 'opacity:.7;transform:scale(.96)', 50: 'opacity:1;transform:scale(1.05)', 100: 'opacity:.7;transform:scale(.96)' }),
      kf('spin', { 0: 'transform:rotate(0deg)', 100: 'transform:rotate(360deg)' }),
      kf('spinr', { 0: 'transform:rotate(360deg)', 100: 'transform:rotate(0deg)' }),
      kf('float', { 0: 'transform:translateY(0)', 50: 'transform:translateY(-6px)', 100: 'transform:translateY(0)' }),
      kf('rise', { 0: 'transform:translateY(0);opacity:0', 15: 'opacity:.9', 85: 'opacity:.6', 100: 'transform:translateY(-120px);opacity:0' }),
      kf('draw', { 0: 'stroke-dashoffset:300', 40: 'stroke-dashoffset:0', 85: 'stroke-dashoffset:0;opacity:1', 100: 'stroke-dashoffset:0;opacity:0' }),
      '.breathe{animation:breathe 12s ease-in-out infinite}',
      '.halo{animation:halo 9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}',
      '.ring1{animation:spin 90s linear infinite;transform-origin:905px 232px}',
      '.ring2{animation:spinr 60s linear infinite;transform-origin:905px 232px}',
      '.float{animation:float 7s ease-in-out infinite}',
      '.float2{animation:float 9s ease-in-out -3s infinite}',
      '.rise{animation:rise 14s linear infinite}',
      '.draw{stroke-dasharray:300;animation:draw 16s ease-in-out infinite}');

    body.push(h('g', { 'clip-path': 'url(#frame)' },
      h('rect', { width: W, height: H, fill: 'url(#sky)' }),
      h('rect', { width: W, height: H, fill: 'url(#neb3)' }),
      h('rect', { width: W, height: H, fill: 'url(#neb1)', class: 'breathe' }),
      h('rect', { width: W, height: H, fill: 'url(#neb2)', class: 'breathe', style: 'animation-delay:-6s' }),
      starfield({ x: 10, y: 10, w: W - 20, h: H - 20, count: 120, sparkles: 11, seed: 11, avoid: [[50, 80, 560, 320], [740, 70, 330, 340]] }),
      starfield({ x: 700, y: 60, w: 420, h: 330, count: 26, sparkles: 2, seed: 12, maxR: 1.3 })));

    // faint constellation top-centre, drawn on a loop
    const cons = [[640, 64], [676, 92], [718, 78], [752, 108], [700, 132], [790, 66]];
    body.push(h('g', { opacity: 0.8 },
      h('path', { class: 'draw', d: `M${cons[0].join(' ')}L${cons[1].join(' ')}L${cons[2].join(' ')}L${cons[3].join(' ')}L${cons[4].join(' ')}L${cons[1].join(' ')}M${cons[2].join(' ')}L${cons[5].join(' ')}`, stroke: C.lavender, 'stroke-width': 1, 'stroke-opacity': 0.55 }),
      cons.map(([x, y], i) => h('circle', { cx: x, cy: y, r: i % 2 ? 1.8 : 2.4, fill: C.pearl, class: 'tw', style: `animation-delay:${-i * 0.8}s` }))));

    // shooting stars (long intervals)
    for (const s of [
      shootingStar({ id: 's1', x1: 470, y1: 26, x2: 690, y2: 128, period: 19, delay: 3 }),
      shootingStar({ id: 's2', x1: 980, y1: 20, x2: 1160, y2: 104, period: 27, delay: 11, len: 90 }),
    ]) { css.push(s.css); defs.push(s.defs); body.push(s.body); }

    // ---- observatory (right)
    const cx = 905, cy = 232;
    body.push(h('circle', { cx, cy, r: 186, fill: 'url(#disc)' }));
    // astrolabe rings
    const ticks = [];
    for (let i = 0; i < 72; i++) {
      const [x1, y1] = polar(cx, cy, 168, i * 5);
      const [x2, y2] = polar(cx, cy, i % 6 === 0 ? 156 : 162, i * 5);
      ticks.push(`M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`);
    }
    body.push(h('g', { class: 'ring1' },
      h('circle', { cx, cy, r: 168, stroke: C.lavender, 'stroke-opacity': 0.42, 'stroke-width': 1.2 }),
      h('path', { d: ticks.join(''), stroke: C.lavender, 'stroke-opacity': 0.4, 'stroke-width': 1 }),
      [0, 90, 180, 270].map((a) => { const [x, y] = polar(cx, cy, 168, a); return h('path', { d: sparkleD(x, y, 6), fill: C.rose }); })));
    body.push(h('g', { class: 'ring2' },
      h('circle', { cx, cy, r: 136, stroke: C.blush, 'stroke-opacity': 0.3, 'stroke-width': 1, 'stroke-dasharray': '2 7' }),
      (() => { const [x, y] = polar(cx, cy, 136, 200); return h('circle', { cx: r(x), cy: r(y), r: 6, fill: 'url(#planet2)' }); })(),
      h('circle', { cx, cy, r: 108, stroke: C.lavender, 'stroke-opacity': 0.22, 'stroke-width': 1 })));

    // orbit ellipse with travelling ringed planet (SMIL motion: universally supported)
    const orbit = `M${cx - 250} ${cy}a250 64 0 1 0 500 0a250 64 0 1 0 -500 0`;
    body.push(h('g', { transform: `rotate(-9 ${cx} ${cy})` },
      h('path', { d: orbit, stroke: C.lavender, 'stroke-opacity': 0.28, 'stroke-width': 1, 'stroke-dasharray': '1 6' }),
      h('g', { class: 'rm-hide' },
        h('circle', { r: 11, fill: 'url(#planet)' }),
        h('ellipse', { rx: 19, ry: 4.6, stroke: C.rose, 'stroke-width': 1.6, transform: 'rotate(-18)' }),
        h('animateMotion', { dur: '38s', repeatCount: 'indefinite', path: orbit })),
      h('g', { class: 'rm-show' }, h('g', { transform: `translate(${cx - 236} ${cy + 22})` },
        h('circle', { r: 11, fill: 'url(#planet)' }),
        h('ellipse', { rx: 19, ry: 4.6, stroke: C.rose, 'stroke-width': 1.6, transform: 'rotate(-18)' })))));

    // moon with breathing lunar halo
    body.push(h('g', {},
      h('circle', { cx: 1092, cy: 96, r: 92, fill: 'url(#halo)', class: 'halo' }),
      h('path', { d: crescentD(1092, 96, 46, 0.46, -150), fill: 'url(#moon)' }),
      h('circle', { cx: 1074, cy: 118, r: 4.5, fill: C.blush, opacity: 0.35 }),
      h('circle', { cx: 1066, cy: 92, r: 2.6, fill: C.blush, opacity: 0.3 }),
      sparkle(1150, 150, 5, { fill: C.pearl, class: 'tws', style: 'animation-duration:5s' })));

    // floating platform
    const px = cx, py = 356;
    body.push(h('g', { class: 'float2' },
      h('path', { d: `M${px - 158} ${py}C${px - 120} ${py + 58} ${px + 120} ${py + 58} ${px + 158} ${py}Z`, fill: 'url(#stoneFace)' }),
      h('path', { d: `M${px - 70} ${py + 30}L${px} ${py + 74}L${px + 70} ${py + 30}`, stroke: C.lavender, 'stroke-opacity': 0.25, 'stroke-width': 1 }),
      h('path', { d: sparkleD(px, py + 74, 5), fill: C.blush, opacity: 0.8 }),
      h('ellipse', { cx: px, cy: py, rx: 158, ry: 15, fill: 'url(#stone)', stroke: C.lavender, 'stroke-opacity': 0.6, 'stroke-width': 1.2 }),
      h('ellipse', { cx: px, cy: py - 1, rx: 140, ry: 10, stroke: C.pearl, 'stroke-opacity': 0.18, 'stroke-width': 1 }),
      // balustrade behind lumi
      h('g', { opacity: 0.85 },
        h('path', { d: `M${px - 150} ${py - 46}Q${px} ${py - 62} ${px + 150} ${py - 46}`, stroke: C.lavender, 'stroke-opacity': 0.55, 'stroke-width': 2.2 }),
        [-132, -100, -68, 68, 100, 132].map((dx) => h('path', { d: `M${px + dx} ${py - 8}V${py - 50 + Math.abs(dx) * 0.05}`, stroke: C.lavender, 'stroke-opacity': 0.4, 'stroke-width': 4, 'stroke-linecap': 'round' }))),
      vine({ x: px - 150, y: py + 4, length: 70, dir: -1, seed: 4, scale: 1, color: C.dusk, leaf: C.dusk, bloom: C.blush }),
      vine({ x: px + 152, y: py + 6, length: 60, dir: 1, seed: 9, scale: 0.9, color: C.dusk, leaf: C.dusk, bloom: C.rose }),
      bookStack(px - 104, py + 2),
      telescope(px + 112, py - 30)));

    // Lumi typing on the laptop
    const L = lumi({ id: 'lu', x: px - 6, y: py + 1, scale: 0.8, state: 'coding', seed: 1, animate: mode === 'animated' });
    defs.push(L.defs); css.push(L.css);
    body.push(h('g', { class: 'float2' }, L.svg));

    // rising particles
    const rand = rng(5);
    for (let i = 0; i < 12; i++) {
      body.push(h('circle', { class: 'rise rm-hide', cx: r(rand.range(740, 1080)), cy: r(rand.range(330, 400)), r: r(rand.range(1, 2.2), 1), fill: rand.pick([C.pearl, C.blush, C.mist]), style: `animation-duration:${rand.range(10, 18).toFixed(1)}s;animation-delay:${(-rand() * 18).toFixed(1)}s` }));
    }

    // ---- identity (left)
    const lx = 64;
    body.push(sparkle(lx + 5, 99, 6, { fill: C.blush }));
    body.push(T.text('THE CELESTIAL ENGINEERING STUDIO', { font: 'mono7', size: 14.5, x: lx + 20, y: 104, fill: C.lavender, ls: 0.24 }));
    const name = 'DIYA CHINIWALA';
    let size = 70;
    while (T.measure(name, { font: 'serif7', size, ls: 0.05 }) > 590) size -= 0.5;
    body.push(T.path(name, { font: 'serif7', size, x: lx - 3, y: 176, ls: 0.05, fill: 'url(#name)' }));
    const nameW = T.measure(name, { font: 'serif7', size, ls: 0.05 });
    body.push(h('path', { d: `M${lx} 200H${lx + nameW * 0.62}`, stroke: 'url(#rule)', 'stroke-width': 1.4 }));
    body.push(h('path', { d: crescentD(lx + nameW * 0.62 + 14, 200, 6, 0.45, -40), fill: C.blush }));
    body.push(h('circle', { cx: lx + nameW * 0.62 + 30, cy: 200, r: 1.8, fill: C.lavender }));
    body.push(h('circle', { cx: lx + nameW * 0.62 + 40, cy: 200, r: 1.2, fill: C.lavender, opacity: 0.7 }));

    // identity line with sparkle separators
    const parts = profile.identity.split(' • ');
    let ix = lx;
    parts.forEach((p, i) => {
      body.push(T.text(p, { font: 'sans6', size: 21, x: ix, y: 244, fill: C.mist }));
      ix += T.measure(p, { font: 'sans6', size: 21 });
      if (i < parts.length - 1) { body.push(sparkle(ix + 15, 237, 5, { fill: C.blush })); ix += 30; }
    });
    const tag = T.para(profile.tagline, { font: 'sans5', size: 18, x: lx, y: 280, maxWidth: 560, lh: 1.42, fill: C.pearl, opacity: 0.8, balance: true });
    body.push(tag.svg);

    // terminal typing pill
    const ty = 280 + tag.height + 16;
    body.push(h('rect', { x: lx, y: ty, width: 540, height: 50, rx: 25, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.5, 'stroke-width': 1.2 }));
    body.push(h('path', { d: sparkleD(lx + 28, ty + 25, 7), fill: C.lavender }));
    const typ = typing(T, profile.typing, { x: lx + 50, y: ty + 32, size: 19 });
    defs.push(h('clipPath', { id: 'pill' }, h('rect', { x: lx + 40, y: ty + 3, width: 492, height: 44, rx: 20 })));
    css.push(typ.css);
    body.push(h('g', { 'clip-path': 'url(#pill)' }, typ.svg));

    // frame hairline
    defs.push(h('linearGradient', { id: 'hb', x1: 0, y1: 0, x2: 1, y2: 1 },
      h('stop', { offset: 0, 'stop-color': C.lavender, 'stop-opacity': 0.7 }),
      h('stop', { offset: 0.5, 'stop-color': C.blush, 'stop-opacity': 0.5 }),
      h('stop', { offset: 1, 'stop-color': C.lavender, 'stop-opacity': 0.7 })));
    body.push(h('rect', { x: 0.75, y: 0.75, width: W - 1.5, height: H - 1.5, rx: 30, stroke: 'url(#hb)', 'stroke-width': 1.5 }));

    defs.push(T.defs());
    let cssText = css.join('');
    if (mode === 'static') cssText += '*{animation:none!important}.rm-hide{display:none!important}.rm-show{display:inline!important}';
    const svg = doc({
      w: W, h: H,
      title: `${profile.name} — ${profile.identity}`,
      desc: `${profile.tagline} Animated hero: Lumi, an original lavender celestial cat, types on a laptop on a floating observatory platform beneath a crescent moon, orbiting planets and twinkling stars. A typing line cycles through: ${profile.typing.join('; ')}.`,
      css: cssText, defs, body,
    });
    out.push(writeAtomic(mode === 'animated' ? 'assets/hero/celestial-hero.svg' : 'assets/hero/celestial-hero-static.svg', svg));
  }
  return out;
}
