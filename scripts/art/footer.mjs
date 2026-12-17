// Footer: "Until the Next Orbit". Lumi waves goodbye, then curls up asleep on the crescent moon.
// Static/reduced-motion variant shows the goodbye wave only.
import { C, h, r, doc, kf, writeAtomic, rng } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { cardFrame, starfield, TWINKLE_CSS, sparkleD, crescentD, shootingStar, flower, vine } from '../lib/ornaments.mjs';
import { lumi } from '../lib/lumi.mjs';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from '../lib/svg.mjs';

const profile = JSON.parse(readFileSync(resolve(ROOT, 'data/profile.json'), 'utf8'));

const FORCE_STATIC = '*{animation:none!important}.rm-hide{display:none!important}.rm-show{display:inline!important}';

export function buildFooter() {
  const out = [];
  for (const mode of ['animated', 'static']) {
    const T = createTypesetter('f');
    const W = 1200, H = 380;
    const F = cardFrame({ id: 'ft', w: W, h: H, glow: [0.78, 0.35], glow2: [0.2, 1] });
    const tx = 400;
    const css = [TWINKLE_CSS,
      kf('halo', { 0: 'opacity:.35;transform:scale(1)', 50: 'opacity:.6;transform:scale(1.06)', 100: 'opacity:.35;transform:scale(1)' }),
      '.halo{animation:halo 7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}',
      kf('byeA', { 0: 'opacity:1', 44: 'opacity:1', 50: 'opacity:0', 94: 'opacity:0', 100: 'opacity:1' }),
      kf('byeB', { 0: 'opacity:0', 46: 'opacity:0', 54: 'opacity:1', 92: 'opacity:1', 98: 'opacity:0', 100: 'opacity:0' }),
      '.byeA{animation:byeA 20s ease-in-out infinite}.byeB{animation:byeB 20s ease-in-out infinite;opacity:0}',
      kf('rise', { 0: 'transform:translateY(0);opacity:0', 15: 'opacity:.9', 100: 'transform:translateY(-150px);opacity:0' }),
      '.rise{animation:rise 9s linear infinite}',
      kf('orb', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }),
      kf('cloud', { 0: 'transform:translateX(0)', 50: 'transform:translateX(10px)', 100: 'transform:translateX(0)' }),
      '.cl{animation:cloud 9s ease-in-out infinite}',
    ];
    const bye = lumi({ id: 'lb', x: 1064, y: 318, scale: 0.62, state: 'goodbye', seed: 5 });
    const zz = lumi({ id: 'lz', x: 168, y: 214, scale: 0.92, state: 'sleeping', seed: 6 });
    css.push(bye.css, zz.css);
    const S = 0.86, mcx = 900, mcy = 176;
    const defs = [F.defs, bye.defs, zz.defs,
      h('linearGradient', { id: 'moonF', x1: 0, y1: 0, x2: 1, y2: 1 }, h('stop', { offset: 0, 'stop-color': C.pearl }), h('stop', { offset: 1, 'stop-color': C.blush })),
      h('radialGradient', { id: 'haloF' }, h('stop', { offset: 0, 'stop-color': C.blush, 'stop-opacity': 0.5 }), h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
      h('linearGradient', { id: 'ttlF', x1: tx - 250, y1: 0, x2: tx + 250, y2: 0, gradientUnits: 'userSpaceOnUse' }, h('stop', { offset: 0, 'stop-color': C.lavender }), h('stop', { offset: 0.55, 'stop-color': C.pearl }), h('stop', { offset: 1, 'stop-color': C.blush })),
    ];
    const body = [];
    body.push(h('g', { 'clip-path': F.clip }, starfield({ x: 20, y: 16, w: W - 40, h: H - 90, count: 80, sparkles: 7, seed: 31, maxR: 1.6, avoid: [[140, 70, 520, 210]] })));
    const sh = shootingStar({ id: 'fs1', x1: 620, y1: 40, x2: 760, y2: 110, period: 15, delay: 4, len: 110 });
    css.push(sh.css); defs.push(sh.defs); body.push(sh.body);

    // text column
    const over = 'END OF TRANSMISSION';
    const ow = T.measure(over, { font: 'mono7', size: 14, ls: 0.24 });
    body.push(T.text(over, { font: 'mono7', size: 14, x: tx, y: 96, anchor: 'middle', fill: C.lavender, ls: 0.24 }));
    body.push(h('path', { d: sparkleD(tx - ow / 2 - 16, 91, 5), fill: C.blush }), h('path', { d: sparkleD(tx + ow / 2 + 14, 91, 5), fill: C.blush }));
    body.push(T.path('Until the Next Orbit', { font: 'serif6', size: 56, x: tx, y: 160, anchor: 'middle', fill: 'url(#ttlF)' }));
    const { line1: l1, line2: l2 } = profile.footer;
    body.push(T.text(l1, { font: 'serifI5', size: 28, x: tx, y: 212, anchor: 'middle', fill: C.pearl }));
    body.push(T.text(l2, { font: 'sans5', size: 18, x: tx, y: 246, anchor: 'middle', fill: C.mist }));
    // tiny orbit flourish under the text
    body.push(h('ellipse', { cx: tx, cy: 276, rx: 120, ry: 8, stroke: C.lavender, 'stroke-opacity': 0.35, 'stroke-dasharray': '2 6' }));
    body.push(h('g', { class: 'rm-hide' }, h('circle', { r: 4, fill: C.blush }), h('animateMotion', { dur: '10s', repeatCount: 'indefinite', path: `M${tx + 120} 276A120 8 0 1 1 ${tx - 120} 276A120 8 0 1 1 ${tx + 120} 276` })));
    body.push(h('circle', { class: 'rm-show', style: 'display:none', cx: tx + 84, cy: 281.7, r: 4, fill: C.blush }));

    // moon + halo
    body.push(h('circle', { cx: mcx, cy: mcy + 10, r: 150, fill: 'url(#haloF)', class: 'halo' }));
    body.push(h('g', { transform: `translate(${r(mcx - 160 * S)} ${r(mcy - 168 * S)}) scale(${S})` },
      h('path', { d: crescentD(160, 168, 118, 0.5, -90), fill: 'url(#moonF)' }),
      [[120, 230, 7], [196, 250, 5], [150, 262, 4]].map(([x, y, rr]) => h('circle', { cx: x, cy: y, r: rr, fill: C.blush, opacity: 0.35 })),
      h('g', { class: 'byeB rm-hide' }, zz.svg)));
    // little cloud for the goodbye pose
    body.push(h('g', { class: 'cl' }, h('path', { d: 'M1004 330q-2 -20 20 -22q8 -18 30 -14q16 -14 34 0q24 -2 26 22q14 4 12 14z', fill: C.cosmic, stroke: C.lavender, 'stroke-opacity': 0.55 })));
    body.push(h('g', { class: 'byeA' }, bye.svg));

    // rising fireflies
    const rnd = rng(12);
    for (let i = 0; i < 10; i++) {
      const x = rnd.range(560, 1160), y = rnd.range(300, 350);
      body.push(h('circle', { cx: r(x), cy: r(y), r: r(rnd.range(1.4, 2.6)), fill: i % 2 ? C.blush : C.pearl, class: 'rise rm-hide', style: `animation-delay:${r(-i * 0.9, 2)}s;animation-duration:${r(rnd.range(8, 12))}s` }));
    }
    // garden along the bottom edge
    const g = [];
    g.push(h('path', { d: `M24 ${H - 22}Q300 ${H - 40} 600 ${H - 28}T1176 ${H - 24}V${H - 4}H24Z`, fill: C.cosmic, opacity: 0.7 }));
    [[60, 1], [180, -1], [880, 1], [1130, -1]].forEach(([x, d], i) => g.push(vine({ x, y: H - 26, length: 90, dir: d, seed: i + 2, scale: 0.8 })));
    [[100, 0.8], [140, 0.6], [230, 0.7], [520, 0.55], [610, 0.75], [700, 0.6], [790, 0.7], [960, 0.6], [1180 - 140, 0.8]].forEach(([x, s], i) =>
      g.push(flower(x, H - 30 - (i % 3) * 4, s, { petal: i % 2 ? C.blush : C.lavender, rot: i * 17, cls: 'tw', opacity: 0.95 })));
    body.push(h('g', { 'clip-path': F.clip }, g));

    defs.push(T.defs());
    let cssText = css.join('');
    if (mode === 'static') cssText += FORCE_STATIC;
    const desc = `Footer artwork. ${l1} ${l2} Lumi stands on a small cloud waving goodbye beside a pearl-and-blush crescent moon` +
      (mode === 'animated' ? ', then curls up asleep on the moon while fireflies rise from a night garden.' : '.');
    out.push(writeAtomic(mode === 'animated' ? 'assets/sections/footer.svg' : 'assets/sections/footer-static.svg',
      doc({ w: W, h: H, title: 'Until the Next Orbit', desc, css: cssText, defs, body: [F.back, body, F.front] })));
  }
  return out;
}
