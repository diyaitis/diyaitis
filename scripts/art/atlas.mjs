// The Skill Atlas: five technology constellations. Every entry comes from data/projects.json,
// where each technology records the repository evidence that justifies it.
import { C, h, r, doc, kf, writeAtomic, mix } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { cardFrame, starfield, TWINKLE_CSS, sparkle, sparkleD } from '../lib/ornaments.mjs';
import { lumi } from '../lib/lumi.mjs';
import { projects } from './card.mjs';
import { cylinder } from './viz.mjs';

const EMBLEMS = {
  lang: () => h('path', { d: 'M-7 -8L-15 0L-7 8M7 -8L15 0L7 8M3 -11L-3 11', stroke: C.pearl, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  ai: () => h('g', {}, h('path', { d: sparkleD(0, 0, 13, 0.24), fill: C.pearl }), h('circle', { cx: 9, cy: -9, r: 2.4, fill: C.blush })),
  fe: () => h('g', {}, h('rect', { x: -14, y: -10, width: 28, height: 20, rx: 3, stroke: C.pearl, 'stroke-width': 2 }), h('path', { d: 'M-14 -4H14', stroke: C.pearl, 'stroke-width': 1.6 }), h('circle', { cx: -10, cy: -7, r: 1.2, fill: C.blush })),
  be: () => h('g', {}, [-8, 0, 8].map((y) => h('rect', { x: -13, y: y - 3.4, width: 26, height: 6.8, rx: 2, stroke: C.pearl, 'stroke-width': 1.7 })), [-8, 0, 8].map((y) => h('circle', { cx: 8, cy: y, r: 1.2, fill: C.blush }))),
  data: () => h('g', { transform: 'translate(-12 -13)' }, cylinder(0, 0, 24, 26, { fill: C.cosmic, stroke: C.pearl })),
};

export function buildAtlas() {
  const T = createTypesetter('s');
  const W = 1200, H = 640;
  const F = cardFrame({ id: 'sa', w: W, h: H, glow: [0.5, 0.0], glow2: [0.1, 0.9] });
  const clusters = projects.skills.clusters;
  const css = [TWINKLE_CSS,
    kf('spin', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }),
    kf('act', { 0: 'opacity:0;transform:scale(.6)', 8: 'opacity:.95;transform:scale(1.25)', 22: 'opacity:0;transform:scale(1.6)', 100: 'opacity:0;transform:scale(1.6)' }),
    kf('fall', { 0: 'transform:translate(0,0);opacity:0', 8: 'opacity:1', 55: 'transform:translate(-70px,60px);opacity:0', 100: 'transform:translate(-70px,60px);opacity:0' }),
    '.act{animation:act 9s ease-out infinite;transform-box:fill-box;transform-origin:center;opacity:0}',
    '.fall{animation:fall 7s ease-in infinite}',
  ];
  const L = lumi({ id: 'lg', x: 1092, y: 620, scale: 0.5, state: 'stargaze', seed: 4 });
  css.push(L.css);
  const defs = [F.defs, L.defs,
    h('radialGradient', { id: 'pl', cx: 0.35, cy: 0.3, r: 0.8 }, h('stop', { offset: 0, 'stop-color': C.lavender }), h('stop', { offset: 1, 'stop-color': C.cosmic })),
    h('radialGradient', { id: 'plB', cx: 0.35, cy: 0.3, r: 0.8 }, h('stop', { offset: 0, 'stop-color': C.blush }), h('stop', { offset: 1, 'stop-color': C.cosmic })),
    h('linearGradient', { id: 'hz', x1: 0, y1: 0, x2: 1, y2: 0 }, h('stop', { offset: 0, 'stop-color': C.lavender, 'stop-opacity': 0 }), h('stop', { offset: 0.5, 'stop-color': C.lavender, 'stop-opacity': 0.5 }), h('stop', { offset: 1, 'stop-color': C.lavender, 'stop-opacity': 0 })),
  ];
  const body = [h('g', { 'clip-path': F.clip }, starfield({ x: 20, y: 20, w: W - 40, h: H - 40, count: 70, sparkles: 6, seed: 91, maxR: 1.5, avoid: [[30, 160, 1140, 380]] }))];

  const colW = (W - 80) / clusters.length;
  let nodeIndex = 0;
  clusters.forEach((cl, ci) => {
    const cx = 40 + colW * ci + colW / 2;
    const ey = 92;
    // emblem planet with rotating ring
    body.push(h('circle', { cx, cy: ey, r: 30, fill: ci % 2 ? 'url(#plB)' : 'url(#pl)', stroke: C.lavender, 'stroke-opacity': 0.5 }));
    body.push(h('g', { transform: `translate(${r(cx)} ${ey})` }, EMBLEMS[cl.id]()));
    body.push(h('g', { style: `animation:spin ${22 + ci * 5}s linear infinite${ci % 2 ? ' reverse' : ''};transform-origin:${r(cx)}px ${ey}px` },
      h('ellipse', { cx: r(cx), cy: ey, rx: 48, ry: 48, stroke: C.lavender, 'stroke-opacity': 0.3, 'stroke-dasharray': '2 6' }),
      h('circle', { cx: r(cx + 48), cy: ey, r: 3.4, fill: C.blush })));
    const title = cl.title.toUpperCase();
    let ts = 13.5;
    while (T.measure(title, { font: 'mono7', size: ts, ls: 0.16 }) > colW - 20) ts -= 0.25;
    body.push(T.text(title, { font: 'mono7', size: ts, x: cx, y: 160, anchor: 'middle', fill: C.lavender, ls: 0.16 }));
    body.push(h('path', { d: `M${r(cx - 26)} 174H${r(cx + 26)}`, stroke: C.blush, 'stroke-opacity': 0.6 }));

    // items as a zig-zag constellation
    const pts = cl.items.map((it, i) => [cx - 72 + (i % 2) * 18, 204 + i * 45]);
    const d = 'M' + pts.map(([x, y]) => `${r(x)} ${r(y)}`).join('L');
    body.push(h('path', { d, stroke: C.lavender, 'stroke-opacity': 0.35, 'stroke-width': 1.1 }));
    body.push(h('g', { class: 'rm-hide' }, h('circle', { r: 3, fill: C.pearl }), h('circle', { r: 7, fill: C.blush, opacity: 0.25 }), h('animateMotion', { dur: `${5 + ci}s`, repeatCount: 'indefinite', path: d, begin: `${-ci * 1.3}s` })));
    cl.items.forEach((it, i) => {
      const [x, y] = pts[i];
      const own = it.evidence.startsWith('GitHub bio');
      body.push(h('circle', { cx: r(x), cy: y, r: 12, fill: C.blush, class: 'act', style: `animation-delay:${r(nodeIndex * 0.27, 2)}s` }));
      body.push(h('path', { d: sparkleD(x, y, i === 0 ? 8 : 6.5, 0.24), fill: own ? C.blush : i === 0 ? C.pearl : C.mist }));
      let fs = 16.5;
      while (T.measure(it.name, { font: 'sans6', size: fs }) > colW - (x - (cx - colW / 2)) - 30 && fs > 13) fs -= 0.25;
      body.push(T.text(it.name + (own ? '*' : ''), { font: 'sans6', size: fs, x: x + 16, y: y + fs * 0.36, fill: C.pearl }));
      nodeIndex++;
    });
  });

  // horizon band with Lumi stargazing and the evidence note
  body.push(h('path', { d: `M40 ${H - 34}H${W - 40}`, stroke: 'url(#hz)', 'stroke-width': 1.2 }));
  body.push(T.text('Every technology above is evidenced by public repository code, manifests or READMEs.', { font: 'sans5', size: 14, x: 52, y: H - 66, fill: C.mist }));
  body.push(T.text('* Spring Boot is listed from the GitHub bio; no public repository uses it yet.', { font: 'sans5', size: 14, x: 52, y: H - 46, fill: C.mist, opacity: 0.85 }));
  [[1010, 520, 0], [1160, 500, -2.3], [1090, 470, -4.6]].forEach(([x, y, dl]) => body.push(h('g', { class: 'fall rm-hide', style: `animation-delay:${dl}s` },
    h('path', { d: `M${x} ${y}l26 -22`, stroke: C.rose, 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: 0.7 }), h('path', { d: sparkleD(x, y, 5), fill: C.pearl }))));
  body.push(L.svg);

  defs.push(T.defs());
  const desc = 'Technology atlas. ' + clusters.map((c) => `${c.title}: ${c.items.map((i) => i.name).join(', ')}`).join('. ') + '. Spring Boot comes from the GitHub bio; everything else is evidenced by public repositories. Lumi watches falling stars from the horizon.';
  return [writeAtomic('assets/sections/skill-atlas.svg', doc({ w: W, h: H, title: 'The Skill Atlas', desc, css: css.join(''), defs, body: [F.back, body, F.front] }))];
}
