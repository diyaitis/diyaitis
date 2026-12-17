// Real-Time Orders: orders table -> AFTER trigger -> pg_notify -> Node.js LISTEN -> EventEmitter -> ws broadcast -> clients.
// Signature motion: one change ripples outward. Every 3 s a new event (INSERT, UPDATE, UPDATE, DELETE)
// lights the trigger, races up the wire, and the ws server broadcasts concentric waves that update
// every client window at the same instant.
import { C, h, r, kf, mix } from '../../lib/svg.mjs';
import { sparkleD } from '../../lib/ornaments.mjs';

export const alt = 'a row in the PostgreSQL orders table is inserted, moves from pending to shipped to delivered, and is deleted; each change fires an AFTER trigger that calls pg_notify on the orders_updates channel, a dedicated Node.js LISTEN connection hands it to an EventEmitter, and the ws WebSocket server broadcasts it so three browser clients update in sync, with no HTTP polling.';

const LOOP = 12; // four 3 s phases: INSERT, UPDATE (shipped), UPDATE (delivered), DELETE
const PHASE = 3;

/** Step keyframes that are "on" between start% and end% (end may wrap past 100). */
function win(name, start, end, { on = 'opacity:1', off = 'opacity:0' } = {}) {
  const f = {};
  if (end <= 100) {
    f[0] = start === 0 ? on : off;
    if (start > 0) f[start] = on;
    if (end < 100) f[end] = off;
    f[100] = end < 100 ? off : on;
  } else {
    const e = r(end - 100, 2);
    f[0] = on;
    f[e] = off;
    f[start] = on;
    f[100] = on;
  }
  return `@keyframes ${name}{${Object.entries(f).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}%{${v}}`).join('')}}.${name}{animation:${name} ${LOOP}s step-end infinite}`;
}

function pill(T, text, x, y, { size = 11, cls, opacity, tone = 'lav' } = {}) {
  const tones = {
    pending: { fill: C.ink, stroke: C.lavender, color: C.mist },
    shipped: { fill: C.cosmic, stroke: C.blush, color: C.rose },
    delivered: { fill: mix('cosmic', 'lavender', 0.32), stroke: C.pearl, color: C.pearl },
    lav: { fill: C.cosmic, stroke: C.lavender, color: C.pearl },
  }[tone];
  const w = T.measure(text, { font: 'mono5', size }) + 16;
  return h('g', { class: cls, opacity },
    h('rect', { x: r(x - w), y: y - 10, width: r(w), height: 20, rx: 10, fill: tones.fill, stroke: tones.stroke, 'stroke-opacity': 0.8 }),
    T.text(text, { font: 'mono5', size, x: x - w + 8, y: y + size * 0.36, fill: tones.color }));
}

const STATES = ['pending', 'shipped', 'delivered'];

export default function viz({ T, W, H }) {
  const css = [];
  const body = [];
  const defs = [];

  // ------------------------------------------------ orders table
  const tx = 10, ty = 12, tw = 222, th = 152;
  body.push(h('rect', { x: tx, y: ty, width: tw, height: th, rx: 14, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.6, 'stroke-width': 1.3 }));
  // mini cylinder icon
  body.push(h('g', {},
    h('path', { d: `M${tx + 14} ${ty + 15}V${ty + 27}A7 2.6 0 0 0 ${tx + 28} ${ty + 27}V${ty + 15}`, fill: C.cosmic, stroke: C.lavender, 'stroke-width': 1.1 }),
    h('ellipse', { cx: tx + 21, cy: ty + 15, rx: 7, ry: 2.6, fill: mix('cosmic', 'lavender', 0.35), stroke: C.lavender, 'stroke-width': 1.1 })));
  body.push(T.text('orders', { font: 'mono7', size: 14, x: tx + 36, y: ty + 26, fill: C.pearl }));
  body.push(T.text('PostgreSQL', { font: 'mono5', size: 11.5, x: tx + tw - 12, y: ty + 25, anchor: 'end', fill: C.mist }));
  body.push(h('path', { d: `M${tx} ${ty + 36}H${tx + tw}`, stroke: C.lavender, 'stroke-opacity': 0.3 }));
  body.push(T.text('id', { font: 'mono5', size: 11, x: tx + 14, y: ty + 53, fill: C.dusk }));
  body.push(T.text('item', { font: 'mono5', size: 11, x: tx + 62, y: ty + 53, fill: C.dusk }));
  body.push(T.text('status', { font: 'mono5', size: 11, x: tx + tw - 12, y: ty + 53, anchor: 'end', fill: C.dusk }));
  const rows = [
    { id: '1041', item: 'tote bag', st: 'shipped' },
    { id: '1042', item: 'desk lamp', active: true },
    { id: '1043', item: 'notebook', st: 'delivered' },
  ];
  rows.forEach((row, i) => {
    const cy = ty + 76 + i * 28;
    if (i) body.push(h('path', { d: `M${tx + 10} ${cy - 14}H${tx + tw - 10}`, stroke: C.lavender, 'stroke-opacity': 0.12 }));
    if (!row.active) {
      body.push(T.text(row.id, { font: 'mono5', size: 12, x: tx + 14, y: cy + 4, fill: C.mist }));
      body.push(T.text(row.item, { font: 'sans6', size: 12.5, x: tx + 62, y: cy + 4.5, fill: C.mist, opacity: 0.85 }));
      body.push(pill(T, row.st, tx + tw - 10, cy, { tone: row.st }));
      return;
    }
    body.push(h('rect', { class: 'rowflash rm-hide', x: tx + 4, y: cy - 13, width: tw - 8, height: 26, rx: 8, fill: C.blush, opacity: 0 }));
    body.push(h('g', { class: 'rowvis' },
      T.text(row.id, { font: 'mono7', size: 12, x: tx + 14, y: cy + 4, fill: C.pearl }),
      T.text(row.item, { font: 'sans7', size: 12.5, x: tx + 62, y: cy + 4.5, fill: C.pearl }),
      STATES.map((s) => pill(T, s, tx + tw - 10, cy, { tone: s, cls: `tst-${s}`, opacity: s === 'shipped' ? 1 : 0 }))));
    body.push(h('rect', { x: tx + 4, y: cy - 13, width: tw - 8, height: 26, rx: 8, stroke: C.blush, 'stroke-opacity': 0.45, 'stroke-dasharray': '3 4' }));
  });
  css.push(win('rowvis', 0, 75));
  css.push(win('tst-pending', 0, 25), win('tst-shipped', 25, 50), win('tst-delivered', 50, 75));

  // ------------------------------------------------ table -> trigger, event chip on the arrow
  const ax = tx + tw / 2;
  body.push(h('path', { d: `M${ax} ${ty + th}V${ty + th + 24}`, stroke: C.lavender, 'stroke-opacity': 0.55, 'stroke-width': 1.4, 'marker-end': 'url(#arr)' }));
  const ev = (txt, cls, op) => {
    const w = T.measure(txt, { font: 'mono7', size: 11.5, ls: 0.06 }) + 18;
    return h('g', { class: cls, opacity: op },
      h('rect', { x: r(ax + 10), y: ty + th + 2, width: r(w), height: 20, rx: 10, fill: C.cosmic, stroke: C.blush, 'stroke-opacity': 0.8 }),
      T.text(txt, { font: 'mono7', size: 11.5, x: ax + 19, y: ty + th + 16, fill: C.rose, ls: 0.06 }));
  };
  body.push(ev('INSERT', 'ev-ins', 0), ev('UPDATE', 'ev-upd', 1), ev('DELETE', 'ev-del', 0));
  css.push(win('ev-ins', 0, 25), win('ev-upd', 25, 75), win('ev-del', 75, 100));

  // ------------------------------------------------ trigger node
  const gx = 10, gy = 190, gw = 232, gh = 50;
  body.push(h('rect', { class: 'trg rm-hide', x: gx - 4, y: gy - 4, width: gw + 8, height: gh + 8, rx: 15, fill: C.blush, opacity: 0 }));
  body.push(h('rect', { x: gx, y: gy, width: gw, height: gh, rx: 12, fill: C.ink, stroke: C.blush, 'stroke-opacity': 0.75, 'stroke-width': 1.3 }));
  body.push(h('path', { d: `M${gx + 24} ${gy + 11}L${gx + 15} ${gy + 27}H${gx + 22}L${gx + 18} ${gy + 40}L${gx + 30} ${gy + 22}H${gx + 23}L${gx + 27} ${gy + 11}Z`, fill: C.blush, stroke: C.line, 'stroke-width': 0.8, 'stroke-linejoin': 'round' }));
  body.push(T.text('AFTER trigger', { font: 'sans7', size: 14, x: gx + 40, y: gy + 21, fill: C.pearl }));
  const notify = "pg_notify('orders_updates')";
  let ns = 11.5;
  while (T.measure(notify, { font: 'mono5', size: ns }) > gw - 50 && ns > 11) ns -= 0.25;
  body.push(T.text(notify, { font: 'mono5', size: ns, x: gx + 40, y: gy + 38, fill: C.mist }));

  // ------------------------------------------------ "no HTTP polling"
  const px = 10, py = 256;
  body.push(h('g', {},
    h('circle', { cx: px + 18, cy: py + 16, r: 12, stroke: C.dusk, 'stroke-width': 1.6 }),
    h('path', { d: `M${px + 18} ${py + 9}V${py + 16}L${px + 23} ${py + 19}`, stroke: C.dusk, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    h('path', { d: `M${px + 4} ${py + 9}A15 15 0 0 1 ${px + 11} ${py + 2}`, stroke: C.dusk, 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
    h('path', { d: `M${px + 9} ${py}L${px + 12} ${py + 2.5}L${px + 8.5} ${py + 5}`, stroke: C.dusk, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    h('path', { d: `M${px + 3} ${py + 31}L${px + 33} ${py + 1}`, stroke: C.blush, 'stroke-width': 2.4, 'stroke-linecap': 'round' })));
  body.push(T.text('no HTTP polling', { font: 'mono7', size: 12.5, x: px + 44, y: py + 13, fill: C.rose }));
  body.push(T.text('the database pushes each change', { font: 'sans5', size: 11.5, x: px + 44, y: py + 30, fill: C.mist }));

  // ------------------------------------------------ Node.js service
  const nx = 266, ny = 12, nw = 158, nh = 256;
  body.push(h('rect', { x: nx, y: ny, width: nw, height: nh, rx: 16, fill: C.midnight, 'fill-opacity': 0.7, stroke: C.lavender, 'stroke-opacity': 0.45, 'stroke-dasharray': '4 4' }));
  body.push(T.text('Node.js · TypeScript', { font: 'mono7', size: 11.5, x: nx + nw / 2, y: ny + 20, anchor: 'middle', fill: C.lavender }));
  const sub = (y, hgt, label, s2, cls, s3) => h('g', {},
    h('rect', { class: `${cls} rm-hide`, x: nx + 10, y: y - 4, width: nw - 20, height: hgt + 8, rx: 13, fill: C.blush, opacity: 0 }),
    h('rect', { x: nx + 14, y, width: nw - 28, height: hgt, rx: 11, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.75, 'stroke-width': 1.3 }),
    T.text(label, { font: 'sans7', size: 14, x: nx + nw / 2, y: y + (s3 ? 21 : s2 ? hgt / 2 - 2 : hgt / 2 + 5), anchor: 'middle', fill: C.pearl }),
    s2 && T.text(s2, { font: 'mono5', size: 11.5, x: nx + nw / 2, y: y + (s3 ? 38 : hgt / 2 + 14), anchor: 'middle', fill: C.mist }),
    s3 && T.text(s3, { font: 'mono5', size: 11, x: nx + nw / 2, y: y + 54, anchor: 'middle', fill: C.muted }));
  body.push(sub(ny + 34, 66, 'pg LISTEN', 'orders_updates', 'gl1', 'own connection'));
  body.push(sub(ny + 124, 40, 'EventEmitter', null, 'gl2'));
  body.push(sub(ny + 188, 54, 'ws server', 'broadcast()', 'gl3'));
  const mid = nx + nw / 2;
  body.push(h('path', { d: `M${mid} ${ny + 100}V${ny + 124}M${mid} ${ny + 164}V${ny + 188}`, stroke: C.lavender, 'stroke-opacity': 0.55, 'stroke-width': 1.4 }));

  // ------------------------------------------------ wires + sweeps
  const wires = [
    { d: `M${gx + gw} ${gy + gh / 2}H${nx - 2}V${ny + 67}H${nx + 14}`, cls: 'sw1' },
    { d: `M${mid} ${ny + 100}V${ny + 124}`, cls: 'sw2' },
    { d: `M${mid} ${ny + 164}V${ny + 188}`, cls: 'sw3' },
  ];
  body.push(h('path', { d: wires[0].d, stroke: C.lavender, 'stroke-opacity': 0.5, 'stroke-width': 1.4, 'stroke-linejoin': 'round', 'marker-end': 'url(#arr)' }));
  wires.forEach((w) => body.push(h('path', { d: w.d, pathLength: 100, class: `${w.cls} rm-hide`, stroke: C.pearl, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '16 140', 'stroke-dashoffset': 16 })));

  // ------------------------------------------------ clients
  const cx0 = 470, cw = 160, chh = 70;
  const cys = [14, 102, 190];
  const wsx = nx + nw, wsy = ny + 215;
  cys.forEach((cy, i) => {
    const ty2 = cy + chh / 2 + 6;
    const d = `M${wsx} ${wsy}C${wsx + 26} ${wsy} ${cx0 - 26} ${ty2} ${cx0} ${ty2}`;
    body.push(h('path', { d, stroke: C.lavender, 'stroke-opacity': 0.4, 'stroke-width': 1.2, 'stroke-dasharray': '3 4' }));
    body.push(h('path', { d, pathLength: 100, class: 'bc rm-hide', stroke: C.blush, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-dasharray': '18 140', 'stroke-dashoffset': 18 }));
  });
  cys.forEach((cy, i) => {
    body.push(h('rect', { class: 'cfl rm-hide', x: cx0 - 4, y: cy - 4, width: cw + 8, height: chh + 8, rx: 13, fill: C.blush, opacity: 0 }));
    body.push(h('rect', { x: cx0, y: cy, width: cw, height: chh, rx: 10, fill: C.midnight, stroke: C.lavender, 'stroke-opacity': 0.65, 'stroke-width': 1.2 }));
    body.push(h('path', { d: `M${cx0} ${cy + 20}H${cx0 + cw}`, stroke: C.lavender, 'stroke-opacity': 0.3 }));
    [0, 1, 2].forEach((k) => body.push(h('circle', { cx: cx0 + 11 + k * 9, cy: cy + 10, r: 2.6, fill: [C.blush, C.lavender, C.mist][k], opacity: 0.85 })));
    body.push(T.text(`client ${i + 1}`, { font: 'mono5', size: 11, x: cx0 + cw - 10, y: cy + 14, anchor: 'end', fill: C.mist }));
    const ry = cy + 46;
    body.push(h('rect', { x: cx0 + 8, y: ry - 14, width: cw - 16, height: 28, rx: 8, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.2 }));
    body.push(h('g', { class: 'cvis' },
      T.text('#1042', { font: 'mono7', size: 11.5, x: cx0 + 16, y: ry + 4, fill: C.pearl }),
      STATES.map((s) => pill(T, s, cx0 + cw - 12, ry, { tone: s, size: 11, cls: `cst-${s}`, opacity: s === 'shipped' ? 1 : 0 }))));
    body.push(T.text('row deleted', { font: 'mono5', size: 11, x: cx0 + cw / 2, y: ry + 4, anchor: 'middle', fill: C.muted, opacity: 0, cls: 'cdel' }));
  });
  // clients follow the table once the broadcast lands (62 % of a 3 s phase = 1.86 s = 15.5 % of the loop)
  const o = 15.5;
  css.push(win('cvis', o, 75 + o), win('cdel', 75 + o, 100 + o));
  css.push(win('cst-pending', o, 25 + o), win('cst-shipped', 25 + o, 50 + o), win('cst-delivered', 50 + o, 75 + o));

  // ripples from the ws server
  [0, 0.14, 0.28].forEach((d) => body.push(h('path', { class: 'rip rm-hide', style: `animation-delay:${d}s`, d: `M${wsx} ${wsy - 30}A30 30 0 0 1 ${wsx} ${wsy + 30}`, stroke: C.blush, 'stroke-width': 1.8, fill: 'none', opacity: 0 })));
  body.push(h('path', { d: sparkleD(wsx, wsy, 6), fill: C.blush }));

  // ------------------------------------------------ per-phase choreography (3 s)
  const ph = (name, frames, extra = '') => kf(name, frames) + `.${name}{animation:${name} ${PHASE}s linear infinite${extra}}`;
  css.push(
    ph('rowflash', { 0: 'opacity:0', 4: 'opacity:.55', 30: 'opacity:0', 100: 'opacity:0' }),
    ph('trg', { 0: 'opacity:0', 8: 'opacity:0', 14: 'opacity:.32', 36: 'opacity:0', 100: 'opacity:0' }),
    ph('sw1', { 0: 'stroke-dashoffset:16', 12: 'stroke-dashoffset:16', 36: 'stroke-dashoffset:-100', 100: 'stroke-dashoffset:-100' }),
    ph('gl1', { 0: 'opacity:0', 34: 'opacity:0', 40: 'opacity:.3', 56: 'opacity:0', 100: 'opacity:0' }),
    ph('sw2', { 0: 'stroke-dashoffset:16', 38: 'stroke-dashoffset:16', 46: 'stroke-dashoffset:-100', 100: 'stroke-dashoffset:-100' }),
    ph('gl2', { 0: 'opacity:0', 44: 'opacity:0', 48: 'opacity:.3', 62: 'opacity:0', 100: 'opacity:0' }),
    ph('sw3', { 0: 'stroke-dashoffset:16', 46: 'stroke-dashoffset:16', 52: 'stroke-dashoffset:-100', 100: 'stroke-dashoffset:-100' }),
    ph('gl3', { 0: 'opacity:0', 50: 'opacity:0', 54: 'opacity:.32', 74: 'opacity:0', 100: 'opacity:0' }),
    ph('bc', { 0: 'stroke-dashoffset:18', 52: 'stroke-dashoffset:18', 63: 'stroke-dashoffset:-100', 100: 'stroke-dashoffset:-100' }),
    ph('rip', { 0: 'opacity:0;transform:scale(.3)', 52: 'opacity:0;transform:scale(.3)', 55: 'opacity:.9', 84: 'opacity:0;transform:scale(1.7)', 100: 'opacity:0;transform:scale(1.7)' }),
    ph('cfl', { 0: 'opacity:0', 61: 'opacity:0', 65: 'opacity:.3', 92: 'opacity:0', 100: 'opacity:0' }),
    `.rip{transform-box:fill-box;transform-origin:0% 50%}`,
  );
  return { css: css.join(''), body, defs, alt };
}
