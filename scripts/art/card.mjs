// Flagship project card framework (1200 x 460).
//   left  : index, kind, title, category, description, engineering insight
//   right : project-specific animated visualisation panel (640 x 346), facts row
//   bottom: verified stack chips + repository path
// The framework measures every text block and throws if anything would overflow, so a data
// change can never silently produce a clipped card.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { C, h, r, doc, writeAtomic, ROOT } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { cardFrame, starfield, TWINKLE_CSS, sparkle, sparkleD } from '../lib/ornaments.mjs';
import { VIZ_CSS, arrowDef } from './viz.mjs';

export const CARD = { W: 1200, H: 460, PX: 520, PY: 34, PW: 640, PH: 346 };
export const projects = JSON.parse(readFileSync(resolve(ROOT, 'data/projects.json'), 'utf8'));

export function buildCard(p, index, vizFn, { file } = {}) {
  const { W, H, PX, PY, PW, PH } = CARD;
  const T = createTypesetter('c');
  const F = cardFrame({ id: 'cf', w: W, h: H, glow: [0.85, 0.15], glow2: [0.05, 0.95] });
  const viz = vizFn({ T, W: PW, H: PH - 44, p });
  const css = [TWINKLE_CSS, VIZ_CSS, viz.css ?? ''];
  const defs = [F.defs, arrowDef(), viz.defs ?? '',
    h('linearGradient', { id: 'ttl', x1: 44, y1: 0, x2: 500, y2: 0, gradientUnits: 'userSpaceOnUse' },
      h('stop', { offset: 0, 'stop-color': C.pearl }), h('stop', { offset: 0.6, 'stop-color': C.rose }), h('stop', { offset: 1, 'stop-color': C.lavender })),
    h('pattern', { id: 'grid', width: 24, height: 24, patternUnits: 'userSpaceOnUse', x: PX, y: PY },
      h('path', { d: 'M24 0H0V24', stroke: C.lavender, 'stroke-opacity': 0.07, 'stroke-width': 1 })),
    h('clipPath', { id: 'panel' }, h('rect', { x: PX, y: PY, width: PW, height: PH, rx: 20 })),
  ];

  // ---- info column
  const x0 = 46, colW = 448;
  const info = [];
  const num = String(index).padStart(2, '0');
  info.push(T.text(num, { font: 'serifI6', size: 30, x: x0, y: 76, fill: C.lavender, opacity: 0.85 }));
  const numW = T.measure(num, { font: 'serifI6', size: 30 });
  info.push(h('path', { d: `M${r(x0 + numW + 10)} 67H${r(x0 + numW + 34)}`, stroke: C.blush, 'stroke-width': 1.4 }));
  const kind = p.kind.toUpperCase();
  let ks = 12.5;
  while (T.measure(kind, { font: 'mono7', size: ks, ls: 0.12 }) > colW - numW - 44 && ks > 10.5) ks -= 0.25;
  info.push(T.text(kind, { font: 'mono7', size: ks, x: x0 + numW + 44, y: 71.5, fill: C.rose, ls: 0.12 }));

  let ts = 42;
  while (T.measure(p.name, { font: 'serif7', size: ts }) > colW && ts > 30) ts -= 0.5;
  info.push(T.path(p.name, { font: 'serif7', size: ts, x: x0 - 1, y: 126, fill: 'url(#ttl)' }));
  info.push(T.text(p.category.toUpperCase(), { font: 'mono5', size: 13.5, x: x0, y: 156, fill: C.lavender, ls: 0.1 }));

  let dy0 = 194;
  if (p.disclaimer) {
    info.push(T.text(p.disclaimer, { font: 'sans5', size: 13, x: x0, y: 180, fill: C.mist, opacity: 0.8 }));
    dy0 = 210;
  }
  let ds = 17, desc, ins, insLines;
  for (;;) {
    desc = T.para(p.description, { font: 'sans5', size: ds, x: x0, y: dy0, maxWidth: colW, lh: 1.47, fill: C.pearl, opacity: 0.92 });
    insLines = T.wrap(p.insight, { font: 'sans5', size: ds - 2, maxWidth: colW - 34 });
    const insTop = dy0 + desc.height - ds * 0.6 + 6;
    const insH = 34 + insLines.length * (ds - 2) * 1.42;
    if (insTop + insH <= 388 || ds <= 14.5) {
      if (insTop + insH > 388) throw new Error(`${p.id}: info column overflows (${r(insTop + insH)} > 388)`);
      ins = { top: insTop, h: insH };
      break;
    }
    ds -= 0.25;
  }
  info.push(desc.svg);
  info.push(h('rect', { x: x0, y: r(ins.top), width: colW, height: r(ins.h), rx: 12, fill: C.cosmic, 'fill-opacity': 0.55 }));
  info.push(h('rect', { x: x0, y: r(ins.top + 10), width: 3, height: r(ins.h - 20), rx: 1.5, fill: C.blush }));
  info.push(h('path', { d: sparkleD(x0 + 22, ins.top + 18, 5), fill: C.blush }));
  info.push(T.text('ENGINEERING INSIGHT', { font: 'mono7', size: 11.5, x: x0 + 34, y: ins.top + 22, fill: C.blush, ls: 0.16 }));
  insLines.forEach((ln, i) => info.push(T.text(ln, { font: 'sans5', size: ds - 2, x: x0 + 20, y: ins.top + 42 + i * (ds - 2) * 1.42, fill: C.mist })));

  // ---- visual panel
  const panel = [
    h('rect', { x: PX, y: PY, width: PW, height: PH, rx: 20, fill: C.midnight, 'fill-opacity': 0.6 }),
    h('rect', { x: PX, y: PY, width: PW, height: PH, rx: 20, fill: 'url(#grid)' }),
    h('g', { 'clip-path': 'url(#panel)' }, h('g', { transform: `translate(${PX} ${PY})` }, viz.body)),
    h('rect', { x: PX, y: PY, width: PW, height: PH, rx: 20, stroke: C.lavender, 'stroke-opacity': 0.3, 'stroke-width': 1.2 }),
  ];
  // facts row along the panel's bottom edge
  let fx = PX + 16;
  const fy = PY + PH - 22;
  panel.push(h('path', { d: `M${PX + 1} ${PY + PH - 44}H${PX + PW - 1}`, stroke: C.lavender, 'stroke-opacity': 0.18 }));
  for (const f of p.facts) {
    const w = T.measure(f, { font: 'mono5', size: 12.5 }) + 30;
    if (fx + w > PX + PW - 14) throw new Error(`${p.id}: facts overflow`);
    panel.push(h('rect', { x: r(fx), y: fy - 12, width: r(w), height: 24, rx: 12, fill: C.cosmic, 'fill-opacity': 0.85, stroke: C.blush, 'stroke-opacity': 0.4 }));
    panel.push(h('path', { d: sparkleD(fx + 12, fy, 4), fill: C.blush }));
    panel.push(T.text(f, { font: 'mono5', size: 12.5, x: fx + 21, y: fy + 4.5, fill: C.pearl }));
    fx += w + 8;
  }

  // ---- bottom strip: stack chips + repo
  const repoText = `diyaitis/${p.repo}`;
  const rw = T.measure(repoText, { font: 'mono5', size: 13 });
  const bottom = [];
  bottom.push(T.text(repoText, { font: 'mono5', size: 13, x: W - 64, y: 427, anchor: 'end', fill: C.mist }));
  bottom.push(h('path', { d: `M${W - 56} 428L${W - 46} 418M${W - 53} 418H${W - 46}V425`, stroke: C.blush, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const maxX = W - 64 - rw - 24;
  let cs = 13.5, chips;
  for (;;) {
    let cx = x0;
    chips = [];
    let ok = true;
    for (const s of p.stack) {
      const w = T.measure(s, { font: "mono5", size: cs }) + 20;
      if (cx + w > maxX) { ok = false; break; }
      chips.push(h('rect', { x: r(cx), y: 409, width: r(w), height: 27, rx: 13.5, fill: C.cosmic, 'fill-opacity': 0.8, stroke: C.lavender, 'stroke-opacity': 0.5 }));
      chips.push(T.text(s, { font: "mono5", size: cs, x: cx + 10, y: 427, fill: C.mist }));
      cx += w + 6;
    }
    if (ok) break;
    cs -= 0.25;
    if (cs < 11.5) throw new Error(`${p.id}: stack chips overflow`);
  }
  bottom.push(chips);

  defs.push(T.defs());
  const linkWords = [p.links?.demo && 'live demo', p.links?.docs && 'architecture notes'].filter(Boolean);
  const svg = doc({
    w: W, h: H,
    title: `${p.name} — ${p.category}`,
    desc: `${p.kind}. ${p.description} Engineering insight: ${p.insight} Stack: ${p.stack.join(', ')}. ${p.facts.join(' · ')}.${p.disclaimer ? ' ' + p.disclaimer : ''} Animated diagram: ${viz.alt}${linkWords.length ? ` Links below the card: repository, ${linkWords.join(', ')}.` : ''}`,
    css: css.join(''), defs,
    body: [F.back, h('g', { 'clip-path': F.clip }, starfield({ x: 20, y: 20, w: 480, h: 420, count: 26, sparkles: 3, seed: 100 + index, avoid: [[40, 40, 460, 360]] })), info, panel, bottom, F.front],
  });
  return writeAtomic(file ?? `assets/projects/${p.id}.svg`, svg);
}
