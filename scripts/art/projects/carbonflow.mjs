// Carbonflow ESG Platform (assignment prototype):
// SAP + utility CSV uploads (real parsers) and a SIMULATED travel API -> normalisation
// (quantity -> normalised unit, x emission factor = kg CO2e, Scope 1/2/3) -> analyst review table
// (suspicious-row flags; EmissionRow.status pending / approved / rejected + reviewed_by / reviewed_at fields).
// Signature motion: an ingest "conveyor" into a scanning normaliser, then rows landing in the
// review table and being stamped.
import { C, h, r, kf, mix } from '../../lib/svg.mjs';
import { sparkleD } from '../../lib/ornaments.mjs';
import { tag, status } from '../viz.mjs';

export const alt = 'rows from SAP fuel/procurement and utility-electricity CSV uploads, plus a clearly marked simulated travel API, slide into a normaliser that converts quantities, applies emission factors to get kg CO2e and assigns Scope 1, 2 or 3; normalised rows land in the analyst review table, where suspicious rows are flagged and each row is marked approved or rejected; rows carry status, reviewed_by and reviewed_at fields.';

const check = (x, y, c = C.blush) => h('path', { d: `M${x - 4} ${y}l3 3l6 -7`, stroke: c, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const flagIcon = (x, y, c = C.blush) => h('g', {}, h('path', { d: `M${x} ${y + 7}V${y - 7}`, stroke: c, 'stroke-width': 1.6, 'stroke-linecap': 'round' }), h('path', { d: `M${x} ${y - 7}H${x + 9}L${x + 6.5} ${y - 3.5}L${x + 9} ${y}H${x}Z`, fill: c }));

function csvIcon(T, x, y, { dashed = false, plane = false } = {}) {
  const f = 6;
  return h('g', {},
    h('path', { d: `M${x - 11} ${y - 14}H${x + 11 - f}L${x + 11} ${y - 14 + f}V${y + 14}H${x - 11}Z`, fill: dashed ? 'none' : C.pearl, stroke: dashed ? C.rose : C.line, 'stroke-width': 1.3, 'stroke-dasharray': dashed ? '3 2.5' : undefined, 'stroke-linejoin': 'round' }),
    plane
      ? h('path', { d: `M${x - 7} ${y + 1}L${x + 7} ${y - 5}L${x + 3} ${y + 7}L${x} ${y + 2}Z`, fill: C.rose })
      : h('path', { d: `M${x - 7} ${y - 5}H${x + 7}M${x - 7} ${y + 1}H${x + 7}M${x - 7} ${y + 7}H${x + 7}M${x - 2} ${y - 8}V${y + 10}`, stroke: C.dusk, 'stroke-width': 1.3, 'stroke-linecap': 'round' }));
}

export default function viz({ T }) {
  const css = [];
  const body = [];
  const LOOP = 10; // seconds

  // ---------------- sources (left)
  const sx = 6, sw = 134, sh = 52;
  const sources = [
    { y: 12, label: 'SAP CSV', sub: 'fuel · procure' },
    { y: 76, label: 'Utility CSV', sub: 'electricity' },
    { y: 140, label: 'Travel API', sub: 'simulated', sim: true },
  ];
  sources.forEach((s, i) => {
    body.push(h('rect', { x: sx, y: s.y, width: sw, height: sh, rx: 12, fill: s.sim ? 'none' : C.ink, stroke: s.sim ? C.rose : C.lavender, 'stroke-opacity': s.sim ? 0.9 : 0.7, 'stroke-width': 1.3, 'stroke-dasharray': s.sim ? '5 4' : undefined }));
    body.push(csvIcon(T, sx + 19, s.y + sh / 2, { dashed: s.sim, plane: s.sim }));
    body.push(T.text(s.label, { font: 'sans7', size: 13.5, x: sx + 38, y: s.y + 23, fill: C.pearl }));
    body.push(T.text(s.sub, { font: 'mono5', size: 11, x: sx + 38, y: s.y + 39, fill: s.sim ? C.rose : C.mist }));
    // raw-row token sliding into the normaliser (signature: conveyor)
    body.push(h('g', { class: 'tok rm-hide', style: `animation-delay:${r(i * 0.45, 2)}s` },
      h('rect', { x: sx + sw + 4, y: s.y + sh / 2 - 6, width: 26, height: 12, rx: 3, fill: s.sim ? 'none' : C.cosmic, stroke: s.sim ? C.rose : C.lavender, 'stroke-dasharray': s.sim ? '2 2' : undefined }),
      [0, 1, 2].map((k) => h('rect', { x: sx + sw + 8 + k * 7, y: s.y + sh / 2 - 2, width: 5, height: 4, rx: 1, fill: k === 1 ? C.blush : C.mist }))));
  });
  css.push(kf('tok', { 0: 'transform:translateX(0);opacity:0', 3: 'opacity:1', 14: 'transform:translateX(32px);opacity:1', 18: 'transform:translateX(36px);opacity:0', 100: 'transform:translateX(36px);opacity:0' }), `.tok{animation:tok ${LOOP / 2}s ease-in-out infinite}`);
  // upload validation rules (from IngestionView)
  body.push(h('rect', { x: sx, y: 206, width: sw, height: 50, rx: 12, fill: C.midnight, 'fill-opacity': 0.6, stroke: C.lavender, 'stroke-opacity': 0.25 }));
  body.push(check(sx + 14, 222), T.text('CSV · ≤ 10 MB', { font: 'mono5', size: 11, x: sx + 24, y: 225, fill: C.mist }));
  body.push(check(sx + 14, 242), T.text('tenant · source', { font: 'mono5', size: 11, x: sx + 24, y: 245, fill: C.mist }));

  // ---------------- normaliser (middle)
  const gx = 178, gy = 12, gw = 124, gh = 244;
  body.push(h('rect', { x: gx, y: gy, width: gw, height: gh, rx: 14, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.7, 'stroke-width': 1.3 }));
  body.push(h('path', { d: `M${gx + 18} ${gy + 26}l8 -12l8 12z`, fill: 'none', stroke: C.blush, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
  body.push(h('path', { d: `M${gx + 26} ${gy + 20}l10 4`, stroke: C.lavender, 'stroke-width': 1.2 }));
  body.push(T.text('Normalise', { font: 'sans7', size: 14, x: gx + 42, y: gy + 25, fill: C.pearl }));
  const steps = ['qty → unit', '× factor', '= kg CO2e'];
  steps.forEach((s, i) => {
    const y = gy + 40 + i * 30;
    body.push(h('rect', { x: gx + 10, y, width: gw - 20, height: 24, rx: 8, fill: C.cosmic, 'fill-opacity': 0.7, stroke: C.lavender, 'stroke-opacity': 0.3, class: `st st${i}` }));
    body.push(T.text(s, { font: 'mono5', size: 11.5, x: gx + gw / 2, y: y + 16, anchor: 'middle', fill: i === 2 ? C.rose : C.pearl }));
  });
  css.push(kf('st', { 0: 'stroke-opacity:.3', 10: 'stroke-opacity:1', 30: 'stroke-opacity:.3', 100: 'stroke-opacity:.3' }), '.st{animation:st 2.4s ease-in-out infinite}.st1{animation-delay:.35s}.st2{animation-delay:.7s}');
  // scope mapping (from the parsers: fuel -> 1, electricity -> 2, procurement/travel -> 3)
  body.push(T.text('SCOPE', { font: 'mono7', size: 11, x: gx + 12, y: gy + 148, fill: C.lavender, ls: 0.16 }));
  const scopes = [['1', 'fuel'], ['2', 'electricity'], ['3', 'travel +', 'procurement']];
  const scopeCol = [C.blush, C.lavender, C.mist];
  scopes.forEach(([n, what, more], i) => {
    const y = gy + 156 + i * 25;
    body.push(h('circle', { cx: gx + 20, cy: y + 9, r: 9, fill: scopeCol[i], opacity: 0.9 }));
    body.push(T.text(n, { font: 'mono7', size: 11, x: gx + 20, y: y + 13, anchor: 'middle', fill: C.midnight }));
    body.push(T.text(what, { font: 'mono5', size: 11, x: gx + 35, y: y + 13, fill: C.mist }));
    if (more) body.push(T.text(more, { font: 'mono5', size: 11, x: gx + 35, y: y + 27, fill: C.mist }));
  });
  // scanning light bar (signature: processing sweep)
  body.push(h('defs', {}, h('linearGradient', { id: 'cbscan', x1: 0, y1: 0, x2: 0, y2: 1 },
    h('stop', { offset: 0, 'stop-color': C.blush, 'stop-opacity': 0 }), h('stop', { offset: 0.5, 'stop-color': C.blush, 'stop-opacity': 0.35 }), h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 }))));
  body.push(h('rect', { class: 'scan rm-hide', x: gx + 2, y: gy + 34, width: gw - 4, height: 26, fill: 'url(#cbscan)' }));
  css.push(kf('scan', { 0: 'transform:translateY(0);opacity:0', 8: 'opacity:1', 85: 'opacity:1', 100: 'transform:translateY(196px);opacity:0' }), '.scan{animation:scan 2.4s linear infinite}');

  // ---------------- review table (right)
  const tx = 314, ty = 12, tw = 320, th = 244;
  body.push(h('rect', { x: tx, y: ty, width: tw, height: th, rx: 14, fill: C.midnight, stroke: C.lavender, 'stroke-opacity': 0.6, 'stroke-width': 1.2 }));
  body.push(T.text('Pending rows · analyst review', { font: 'sans7', size: 13, x: tx + 14, y: ty + 22, fill: C.pearl }));
  body.push(h('path', { d: `M${tx} ${ty + 34}H${tx + tw}`, stroke: C.lavender, 'stroke-opacity': 0.3 }));
  const cols = { src: tx + 12, scope: tx + 135, kg: tx + 153, flag: tx + 211, st: tx + 236 };
  [['SOURCE', cols.src], ['SCOPE', cols.scope - 26], ['kgCO2e', cols.kg], ['FLAG', cols.flag - 10], ['STATUS', cols.st]].forEach(([l, x]) =>
    body.push(T.text(l, { font: 'mono7', size: 11, x, y: ty + 50, fill: C.lavender, ls: 0.08 })));
  const rows = [
    { src: 'SAP · fuel', scope: 0, kg: 0.55, final: 'approved' },
    { src: 'Utility', scope: 1, kg: 0.9, flag: 'period > 35 days', final: 'rejected' },
    { src: 'Travel', scope: 2, kg: 0.35, flag: 'est. distance', final: 'approved', sim: true },
    { src: 'SAP · procure', scope: 2, kg: 0.7, final: 'pending' },
  ];
  rows.forEach((rw, i) => {
    const y = ty + 60 + i * 42;
    const g = [];
    g.push(h('rect', { x: tx + 6, y, width: tw - 12, height: 38, rx: 9, fill: rw.flag ? mix('cosmic', 'blush', 0.12) : C.ink, 'fill-opacity': 0.85, stroke: rw.flag ? C.blush : C.lavender, 'stroke-opacity': rw.flag ? 0.45 : 0.2 }));
    g.push(T.text(rw.src, { font: 'mono5', size: 11.5, x: cols.src, y: y + (rw.flag ? 16 : 23), fill: C.pearl }));
    if (rw.flag) g.push(T.text(rw.flag, { font: 'mono5', size: 11, x: cols.src, y: y + 31, fill: C.rose }));
    g.push(h('circle', { cx: cols.scope, cy: y + 19, r: 8.5, fill: scopeCol[rw.scope] }));
    g.push(T.text(String(rw.scope + 1), { font: 'mono7', size: 11, x: cols.scope, y: y + 23, anchor: 'middle', fill: C.midnight }));
    g.push(h('rect', { x: cols.kg, y: y + 15, width: 42, height: 8, rx: 4, fill: C.cosmic }));
    g.push(h('rect', { x: cols.kg, y: y + 15, width: r(42 * rw.kg), height: 8, rx: 4, fill: C.lavender, class: 'kg', style: `animation-delay:${r(0.5 + i * 0.5, 2)}s` }));
    if (rw.flag) g.push(flagIcon(cols.flag, y + 19));
    else g.push(h('path', { d: `M${cols.flag - 3} ${y + 19}H${cols.flag + 5}`, stroke: C.mist, 'stroke-width': 1.4, opacity: 0.6 }));
    // status: pending pill, then the final stamp (final state is the static default)
    const pend = status(T, 'pending', cols.st, y + 19, { size: 11, fill: C.cosmic, stroke: C.lavender, color: C.mist, cls: rw.final !== 'pending' ? `pd pd${i}` : undefined });
    g.push(pend);
    if (rw.final !== 'pending') {
      const ok = rw.final === 'approved';
      g.push(h('g', { class: `fin fin${i}` },
        status(T, rw.final, cols.st, y + 19, { size: 11, fill: ok ? mix('cosmic', 'lavender', 0.35) : mix('cosmic', 'blush', 0.35), stroke: ok ? C.lavender : C.blush, color: C.pearl })));
    }
    body.push(h('g', { class: `row row${i}` }, g));
  });
  // reviewer trail line
  body.push(h('g', { class: 'trail' },
    h('path', { d: sparkleD(tx + 18, ty + 236, 4.5), fill: C.blush }),
    T.text('fields: status · reviewed_by · reviewed_at', { font: 'mono5', size: 11, x: tx + 28, y: ty + 240, fill: C.mist })));

  // timeline (10 s): rows slide in 0.8-2.6 s, decisions stamped 4.2 / 5.4 / 6.6 s, hold, soft reset
  const pct = (s) => r((s / LOOP) * 100, 2);
  rows.forEach((_, i) => {
    const a = 0.8 + i * 0.45;
    css.push(kf(`row${i}`, { 0: 'opacity:0;transform:translateX(-14px)', [pct(a)]: 'opacity:0;transform:translateX(-14px)', [pct(a + 0.5)]: 'opacity:1;transform:translateX(0)', [pct(9.4)]: 'opacity:1;transform:translateX(0)', 100: 'opacity:0;transform:translateX(0)' }));
    css.push(`.row${i}{animation:row${i} ${LOOP}s ease-out infinite}`);
  });
  [4.2, 5.4, 6.6].forEach((s, i) => {
    css.push(kf(`fin${i}`, { 0: 'opacity:0;transform:scale(1.5)', [pct(s)]: 'opacity:0;transform:scale(1.5)', [pct(s + 0.25)]: 'opacity:1;transform:scale(1)', 100: 'opacity:1;transform:scale(1)' }));
    css.push(kf(`pd${i}`, { 0: 'opacity:1', [pct(s)]: 'opacity:1', [pct(s + 0.15)]: 'opacity:0', 100: 'opacity:0' }));
    css.push(`.fin${i}{animation:fin${i} ${LOOP}s ease-out infinite;transform-box:fill-box;transform-origin:center}.pd${i}{animation:pd${i} ${LOOP}s linear infinite}`);
  });
  // pending pills sit underneath the final stamp: hide them in the static frame
  css.push('.pd{opacity:0}');
  css.push(kf('kg', { 0: 'transform:scaleX(0)', 12: 'transform:scaleX(0)', 22: 'transform:scaleX(1)', 100: 'transform:scaleX(1)' }), `.kg{animation:kg ${LOOP}s ease-out infinite;transform-box:fill-box;transform-origin:left}`);
  css.push(kf('trail', { 0: 'opacity:0', [pct(4.2)]: 'opacity:0', [pct(4.6)]: 'opacity:1', [pct(9.4)]: 'opacity:1', 100: 'opacity:0' }), `.trail{animation:trail ${LOOP}s ease-out infinite}`);

  // ---------------- flow arrows between stages
  [sources[0], sources[1], sources[2]].forEach((s) => body.push(h('path', { d: `M${sx + sw + 34} ${s.y + sh / 2}H${gx - 2}`, stroke: s.sim ? C.rose : C.lavender, 'stroke-opacity': 0.55, 'stroke-width': 1.3, 'stroke-dasharray': s.sim ? '3 3' : undefined, 'marker-end': 'url(#arr)' })));
  body.push(h('path', { d: `M${gx + gw + 2} ${ty + 120}H${tx - 4}`, stroke: C.lavender, 'stroke-opacity': 0.6, 'stroke-width': 1.3, 'marker-end': 'url(#arr)' }));

  // ---------------- API strip (Django REST endpoints from ingestion/urls.py)
  const apis = ['POST /api/ingest/', 'POST /api/travel/fetch/', 'GET /api/rows/?status=pending'];
  body.push(T.text('DJANGO REST', { font: 'mono7', size: 11, x: sx, y: 272, fill: C.lavender, ls: 0.16 }));
  let ax = sx;
  apis.forEach((a) => {
    body.push(status(T, a, ax, 289, { size: 11, fill: C.ink, stroke: C.lavender, color: C.mist }));
    ax += T.measure(a, { font: 'mono5', size: 11 }) + 18 + 10;
  });
  body.push(tag(T, 'React review UI', tx + tw - 2, 272, { anchor: 'end', size: 11, fill: C.rose, font: 'mono7' }));

  return { css: css.join(''), body, alt };
}
