// Mini Design Canvas: a react-konva editor (toolbar, saved canvases, stage with a Transformer, properties panel).
// Signature motion: a cursor directs an 18 s editing session. It adds a rectangle, drags, resizes and
// rotates it with the Transformer handles, picks a new fill, brings it forward over the circle and
// saves. The properties panel tracks every change. All motion is CSS, so reduced motion shows the
// finished, selected state.
import { C, h, r, kf, mix } from '../../lib/svg.mjs';
import { sparkleD } from '../../lib/ornaments.mjs';

export const alt = 'a cursor works in the Mini Design Canvas editor: it adds a rectangle from the toolbar, drags it across the react-konva stage, resizes it from a corner handle and rotates it with the Transformer, changes its fill from the properties panel, brings it forward over a circle and saves, and the canvas appears in the saved canvases list.';

const L = 18; // loop seconds
const LAV = mix('lavender', 'pearl', 0.15);
const CIRCLE = mix('cosmic', 'lavender', 0.55);

/** Step keyframes that are on inside the given [start, end) ranges (percent). */
function steps(name, ranges, { on = 'opacity:1', off = 'opacity:0' } = {}) {
  const f = new Map();
  const isOn = (t) => ranges.some(([a, b]) => t >= a && t < b);
  f.set(0, isOn(0) ? on : off);
  for (const [a, b] of ranges) { f.set(a, on); if (b < 100) f.set(b, off); }
  f.set(100, f.get(0));
  const body = [...f.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${r(k, 2)}%{${v}}`).join('');
  return `@keyframes ${name}{${body}}.${name}{animation:${name} ${L}s step-end infinite}`;
}

/** Smooth keyframes on the shared 18 s timeline. */
const tl = (name, frames, ease = 'ease-in-out') => kf(name, frames) + `.${name}{animation:${name} ${L}s ${ease} infinite}`;
/** A quick blush flash for a click at `t` percent. */
const flash = (name, t, peak = 0.55) => tl(name, { 0: 'opacity:0', [t]: 'opacity:0', [t + 0.6]: `opacity:${peak}`, [t + 3]: 'opacity:0', 100: 'opacity:0' }, 'linear');

export default function viz({ T, W, H }) {
  const css = [];
  const body = [];

  // ------------------------------------------------ window chrome
  const X0 = 4, Y0 = 4, X1 = W - 4, Y1 = H - 4;
  body.push(h('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, rx: 14, fill: C.midnight, stroke: C.lavender, 'stroke-opacity': 0.5, 'stroke-width': 1.2 }));
  body.push(h('path', { d: `M${X0} ${Y0 + 26}H${X1}`, stroke: C.lavender, 'stroke-opacity': 0.25 }));
  [0, 1, 2].forEach((k) => body.push(h('circle', { cx: X0 + 14 + k * 11, cy: Y0 + 13, r: 3.2, fill: [C.blush, C.lavender, C.mist][k], opacity: 0.85 })));
  body.push(T.text('Mini Design Canvas', { font: 'sans7', size: 12.5, x: X0 + 50, y: Y0 + 17.5, fill: C.pearl }));
  {
    const t = 'sign-in optional';
    const w = T.measure(t, { font: 'mono5', size: 11 }) + 16;
    body.push(h('rect', { x: r(X1 - 8 - w), y: Y0 + 4, width: r(w), height: 18, rx: 9, fill: C.cosmic, stroke: C.lavender, 'stroke-opacity': 0.5 }));
    body.push(T.text(t, { font: 'mono5', size: 11, x: X1 - 16, y: Y0 + 17, anchor: 'end', fill: C.mist }));
  }

  // ------------------------------------------------ toolbar
  const BY = 36, BH = 24, bcy = BY + BH / 2;
  const btn = {};
  let bx = 12;
  body.push(T.text('Add', { font: 'sans6', size: 11.5, x: bx, y: bcy + 4, fill: C.muted }));
  bx += T.measure('Add', { font: 'sans6', size: 11.5 }) + 8;
  const icon = {
    rect: (x, y) => h('rect', { x: x - 6.5, y: y - 4.5, width: 13, height: 9, rx: 2, stroke: C.blush, 'stroke-width': 1.5 }),
    circle: (x, y) => h('circle', { cx: x, cy: y, r: 5.2, stroke: C.blush, 'stroke-width': 1.5 }),
    text: (x, y) => T.text('T', { font: 'sans7', size: 13, x, y: y + 4.6, anchor: 'middle', fill: C.blush }),
    trash: (x, y) => h('path', { d: `M${x - 5} ${y - 4}H${x + 5}M${x - 2} ${y - 4}V${y - 6}H${x + 2}V${y - 4}M${x - 4} ${y - 2}L${x - 3.2} ${y + 6}H${x + 3.2}L${x + 4} ${y - 2}`, stroke: C.mist, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    fwd: (x, y) => h('g', {},
      h('rect', { x: x - 6, y: y - 2, width: 8, height: 8, rx: 1.5, stroke: C.mist, 'stroke-width': 1.2 }),
      h('rect', { x: x - 2, y: y - 6, width: 8, height: 8, rx: 1.5, fill: C.mist })),
    back: (x, y) => h('g', {},
      h('rect', { x: x - 2, y: y - 6, width: 8, height: 8, rx: 1.5, stroke: C.mist, 'stroke-width': 1.2 }),
      h('rect', { x: x - 6, y: y - 2, width: 8, height: 8, rx: 1.5, fill: C.mist })),
    undo: (x, y) => h('path', { d: `M${x - 4} ${y - 3}H${x + 1.5}A3.8 3.8 0 0 1 ${x + 1.5} ${y + 4.6}H${x - 3}M${x - 1.5} ${y - 5.6}L${x - 4.2} ${y - 3}L${x - 1.5} ${y - 0.4}`, stroke: C.mist, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    redo: (x, y) => h('path', { d: `M${x + 4} ${y - 3}H${x - 1.5}A3.8 3.8 0 0 0 ${x - 1.5} ${y + 4.6}H${x + 3}M${x + 1.5} ${y - 5.6}L${x + 4.2} ${y - 3}L${x + 1.5} ${y - 0.4}`, stroke: C.mist, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    png: (x, y) => h('path', { d: `M${x} ${y - 5}V${y + 2}M${x - 3} ${y - 1}L${x} ${y + 2}L${x + 3} ${y - 1}M${x - 5} ${y + 5}H${x + 5}`, stroke: C.blush, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  };
  const tools = [
    { id: 'rect', label: 'Rectangle' }, { id: 'circle', label: 'Circle' }, { id: 'text', label: 'Text' }, 'sep',
    { id: 'trash' }, 'sep', { id: 'fwd' }, { id: 'back' }, 'sep', { id: 'undo' }, { id: 'redo' },
  ];
  for (const t of tools) {
    if (t === 'sep') { body.push(h('path', { d: `M${bx + 3} ${BY + 4}V${BY + BH - 4}`, stroke: C.lavender, 'stroke-opacity': 0.25 })); bx += 10; continue; }
    const w = t.label ? 26 + T.measure(t.label, { font: 'sans6', size: 11.5 }) : 28;
    body.push(h('rect', { x: r(bx), y: BY, width: r(w), height: BH, rx: 7, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.35 }));
    body.push(h('rect', { class: `fl-${t.id} rm-hide`, x: r(bx), y: BY, width: r(w), height: BH, rx: 7, fill: C.blush, opacity: 0 }));
    body.push(icon[t.id](t.label ? bx + 13 : bx + 14, bcy));
    if (t.label) body.push(T.text(t.label, { font: 'sans6', size: 11.5, x: bx + 22, y: bcy + 4, fill: C.pearl }));
    btn[t.id] = { x: bx, w, cx: bx + w / 2 };
    bx += w + 4;
  }
  {
    const label = 'Export PNG';
    const w = 28 + T.measure(label, { font: 'sans6', size: 11.5 });
    const x = X1 - 8 - w;
    body.push(h('rect', { x: r(x), y: BY, width: r(w), height: BH, rx: 7, fill: C.cosmic, stroke: C.blush, 'stroke-opacity': 0.6 }));
    body.push(icon.png(x + 13, bcy));
    body.push(T.text(label, { font: 'sans6', size: 11.5, x: x + 23, y: bcy + 4, fill: C.pearl }));
    if (x < bx + 6) throw new Error('canvas: toolbar overflow');
  }

  // ------------------------------------------------ stage
  const SX = 136, SY = 70, SW = 342, SH = 222;
  body.push(h('rect', { x: SX, y: SY, width: SW, height: SH, rx: 10, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.3 }));
  {
    let d = '';
    for (let y = SY + 12; y < SY + SH - 6; y += 17) for (let x = SX + 12; x < SX + SW - 6; x += 17) d += `M${x} ${y}h0`;
    body.push(h('path', { d, stroke: C.dusk, 'stroke-opacity': 0.4, 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
  }
  body.push(T.text('react-konva stage', { font: 'mono5', size: 11, x: SX + SW - 10, y: SY + 18, anchor: 'end', fill: C.muted }));
  // existing text element
  body.push(T.text('make it bloom', { font: 'serifI6', size: 21, x: SX + 16, y: SY + SH - 18, fill: C.pearl }));
  // existing circle (below) — a second copy above the rectangle is shown until "Bring forward"
  const cc = { x: 392, y: 166, r: 36 };
  const circle = (cls, op) => h('circle', { class: cls, cx: cc.x, cy: cc.y, r: cc.r, fill: CIRCLE, stroke: C.lavender, 'stroke-width': 1.4, opacity: op });

  // ------------------------------------------------ rectangle timeline
  const w0 = 88, h0 = 58;
  const A = { cx: 215, cy: 136 };
  const B = { cx: 296, cy: 158 };
  const SXF = 1.4, SYF = 1.35;
  const tlB = { x: B.cx - w0 / 2, y: B.cy - h0 / 2 }; // top-left stays put while resizing from the bottom-right
  const Rz = { cx: tlB.x + (w0 * SXF) / 2, cy: tlB.y + (h0 * SYF) / 2 };
  const ROT = -10;
  const st = (c, s1, s2, rot) => ({ cx: c.cx, cy: c.cy, sx: s1, sy: s2, rot });
  const S = {
    hidden: st(A, 0.02, 0.02, 0),
    spawn: st(A, 1, 1, 0),
    over: st(A, 1.08, 1.08, 0),
    dragged: st(B, 1, 1, 0),
    resized: st(Rz, SXF, SYF, 0),
    rotated: st(Rz, SXF, SYF, ROT),
  };
  // [percent, state]
  const RT = [[0, S.hidden], [15, S.hidden], [16.2, S.over], [17, S.spawn], [19, S.spawn], [31, S.dragged], [34, S.dragged], [45, S.resized], [48, S.resized], [56, S.rotated], [98, S.rotated], [100, S.hidden]];
  const BASE = S.rotated;

  const rad = (d) => (d * Math.PI) / 180;
  const pt = (s, ox, oy) => { // local offset from the centre (in scaled units) -> stage point
    const c = Math.cos(rad(s.rot)), sn = Math.sin(rad(s.rot));
    return [s.cx + ox * c - oy * sn, s.cy + ox * sn + oy * c];
  };
  const dims = (s) => [w0 * s.sx, h0 * s.sy];
  const shapeTf = (s) => { const [cw, ch] = dims(s); return `translate(${r(s.cx, 2)}px,${r(s.cy, 2)}px) rotate(${r(s.rot, 2)}deg) translate(${r(-cw / 2, 2)}px,${r(-ch / 2, 2)}px) scale(${r(s.sx, 3)},${r(s.sy, 3)})`; };
  const animTf = (name, fn) => {
    const frames = {};
    for (const [k, s] of RT) frames[k] = `transform:${fn(s)}`;
    css.push(tl(name, frames), `.${name}{transform-box:view-box;transform-origin:0 0;transform:${fn(BASE)}}`);
  };

  const selOn = [[16.2, 85]];
  const SEL = 'sel';
  css.push(steps(SEL, selOn));
  css.push(tl('rv', { 0: 'opacity:0', 14.9: 'opacity:0', 15: 'opacity:1', 95: 'opacity:1', 98: 'opacity:0', 100: 'opacity:0' }, 'linear'));
  css.push(tl('rfill', { 0: `fill:${LAV}`, 63.6: `fill:${LAV}`, 65: `fill:${C.blush}`, 100: `fill:${C.blush}` }, 'linear'));
  css.push(steps('ctop', [[0, 70.2]]));

  body.push(circle(null, 1));
  const shapeG = h('g', { class: 'rs' },
    h('rect', { class: 'rfill', width: w0, height: h0, rx: 7, fill: C.blush, style: `fill:${C.blush}` }),
    h('rect', { class: SEL, width: w0, height: h0, rx: 1, stroke: C.pearl, 'stroke-width': 1.3, 'vector-effect': 'non-scaling-stroke' }));
  animTf('rs', shapeTf);
  body.push(h('g', { class: 'rv' }, shapeG));
  body.push(circle('ctop', 0));

  // Transformer handles: they ride the same transform as the shape and cancel its scale,
  // so all nine share two keyframe sets instead of one each.
  animTf('cs', (s) => `scale(${r(1 / s.sx, 3)},${r(1 / s.sy, 3)})`);
  const handles = [];
  for (const [u, v] of [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1]]) {
    handles.push(h('g', { transform: `translate(${u * w0} ${v * h0})` },
      h('g', { class: 'cs' }, h('rect', { x: -4, y: -4, width: 8, height: 8, rx: 1.5, fill: C.pearl, stroke: C.cosmic, 'stroke-width': 1 }))));
  }
  handles.push(h('g', { transform: `translate(${w0 / 2} 0)` },
    h('g', { class: 'cs' },
      h('path', { d: 'M0 0V-15', stroke: C.pearl, 'stroke-width': 1.2 }),
      h('circle', { cy: -20, r: 4.6, fill: C.pearl, stroke: C.cosmic, 'stroke-width': 1 }))));
  body.push(h('g', { class: SEL }, h('g', { class: 'rv' }, h('g', { class: 'rs' }, handles))));

  // ------------------------------------------------ left panel: canvas + saved canvases
  const LX = 12, LW = 116;
  body.push(T.text('CANVAS', { font: 'mono7', size: 11, x: LX, y: SY + 12, fill: C.lavender, ls: 0.08 }));
  body.push(h('rect', { x: LX, y: SY + 20, width: LW, height: 22, rx: 6, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.35 }));
  body.push(T.text('Moodboard', { font: 'sans6', size: 11.5, x: LX + 8, y: SY + 35, fill: C.pearl }));
  const save = { x: LX, y: SY + 48, w: 70, h: 22 };
  body.push(h('rect', { x: save.x, y: save.y, width: save.w, height: save.h, rx: 6, fill: C.blush }));
  body.push(h('rect', { class: 'fl-save rm-hide', x: save.x, y: save.y, width: save.w, height: save.h, rx: 6, fill: C.pearl, opacity: 0 }));
  body.push(T.text('Save', { font: 'sans7', size: 11.5, x: save.x + save.w / 2, y: save.y + 15, anchor: 'middle', fill: C.ink, cls: 'sv1' }));
  body.push(T.text('Saving…', { font: 'sans7', size: 11.5, x: save.x + save.w / 2, y: save.y + 15, anchor: 'middle', fill: C.ink, cls: 'sv2', opacity: 0 }));
  css.push(steps('sv1', [[0, 75.6], [78.6, 100]]), steps('sv2', [[75.6, 78.6]]));
  body.push(h('rect', { x: LX + 76, y: save.y, width: LW - 76, height: save.h, rx: 6, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.4 }));
  body.push(T.text('New', { font: 'sans6', size: 11.5, x: LX + 76 + (LW - 76) / 2, y: save.y + 15, anchor: 'middle', fill: C.mist }));
  body.push(T.text('Last saved 16:42', { font: 'mono5', size: 11, x: LX, y: SY + 88, fill: C.muted, cls: 'lsv' }));
  css.push(steps('lsv', [[78.6, 99]]));

  body.push(h('path', { d: `M${LX} ${SY + 100}H${LX + LW}`, stroke: C.lavender, 'stroke-opacity': 0.2 }));
  body.push(T.text('SAVED CANVASES', { font: 'mono7', size: 11, x: LX, y: SY + 120, fill: C.lavender, ls: 0.04 }));
  const saved = ['Launch card', 'Garden notes', 'Moodboard'];
  saved.forEach((name, i) => {
    const y = SY + 130 + i * 28;
    const isNew = i === saved.length - 1;
    const g = h('g', { class: isNew ? 'nsv' : undefined },
      h('rect', { x: LX, y, width: LW, height: 24, rx: 6, fill: isNew ? C.cosmic : C.ink, stroke: isNew ? C.blush : C.lavender, 'stroke-opacity': isNew ? 0.6 : 0.2 }),
      T.text(name, { font: 'sans6', size: 11.5, x: LX + 8, y: y + 16, fill: isNew ? C.pearl : C.mist }),
      icon.trash(LX + LW - 12, y + 12));
    body.push(g);
  });
  css.push(steps('nsv', [[78.6, 99]]));
  css.push(tl('nsvp', { 0: 'opacity:0', 78.6: 'opacity:0', 79.2: 'opacity:.8', 82: 'opacity:0', 100: 'opacity:0' }, 'linear'));
  body.push(h('path', { class: 'nsvp rm-hide', d: sparkleD(LX + LW - 30, SY + 130 + 2 * 28 + 12, 7), fill: C.blush, opacity: 0 }));

  // ------------------------------------------------ properties panel
  const PX0 = SX + SW + 8, PW0 = X1 - 8 - PX0;
  body.push(T.text('RECTANGLE', { font: 'mono7', size: 11, x: PX0, y: SY + 12, fill: C.lavender, ls: 0.08, cls: 'pp' }));
  body.push(h('g', { class: 'pph' }, T.text('Select a shape', { font: 'sans5', size: 11.5, x: PX0, y: SY + 40, fill: C.muted })));
  css.push(steps('pp', selOn), steps('pph', [[0, 16.2], [85, 100]], { on: 'opacity:1', off: 'opacity:0' }));
  // pph is hidden in the base (reduced-motion) state because the shape is shown selected
  const fieldBoxX = PX0 + PW0 - 50;
  const fieldRows = [];
  const fields = [
    { key: 'x', label: 'X' }, { key: 'y', label: 'Y' }, { key: 'rot', label: 'Rotation °' }, { key: 'w', label: 'Width' }, { key: 'h', label: 'Height' },
  ];
  // Konva x/y is the shape's top-left corner (after rotation), relative to the stage.
  const values = (s) => {
    const [cw, ch] = dims(s);
    const [tx, ty] = pt(s, -cw / 2, -ch / 2);
    return { x: Math.round(tx - SX), y: Math.round(ty - SY), rot: Math.round(s.rot), w: Math.round(cw), h: Math.round(ch) };
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const stateAt = (p) => {
    for (let i = 0; i < RT.length - 1; i++) {
      const [k0, s0] = RT[i], [k1, s1] = RT[i + 1];
      if (p >= k0 && p <= k1) {
        const t = k1 === k0 ? 0 : (p - k0) / (k1 - k0);
        return { cx: lerp(s0.cx, s1.cx, t), cy: lerp(s0.cy, s1.cy, t), sx: lerp(s0.sx, s1.sx, t), sy: lerp(s0.sy, s1.sy, t), rot: lerp(s0.rot, s1.rot, t) };
      }
    }
    return RT.at(-1)[1];
  };
  const samples = [17, 23, 27, 31, 37, 41, 45, 52, 56];
  fields.forEach((f, i) => {
    const y = SY + 24 + i * 25;
    const parts = [
      T.text(f.label, { font: 'sans5', size: 11.5, x: PX0, y: y + 14, fill: C.mist }),
      h('rect', { x: fieldBoxX, y, width: 50, height: 20, rx: 5, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.3 }),
    ];
    // value variants: one per distinct sampled value, shown in step windows
    const seq = samples.map((p) => [p, values(stateAt(p))[f.key]]);
    const runs = [];
    for (const [p, v] of seq) { if (!runs.length || runs.at(-1).v !== v) runs.push({ v, a: p }); }
    runs.forEach((run, j) => { run.b = j + 1 < runs.length ? runs[j + 1].a : 100; });
    runs[0].a = 0;
    const baseV = values(BASE)[f.key];
    runs.forEach((run, j) => {
      const name = `v${f.key}${j}`;
      parts.push(T.text(String(run.v).replace('-', '−'), { font: 'mono5', size: 11.5, x: fieldBoxX + 42, y: y + 14, anchor: 'end', fill: C.pearl, cls: name, opacity: run.v === baseV && run.b === 100 ? 1 : 0 }));
      css.push(steps(name, [[run.a, run.b]]));
    });
    fieldRows.push(h('g', {}, parts));
  });
  // fill row + popover
  const fy = SY + 24 + fields.length * 25 + 4;
  fieldRows.push(T.text('Fill', { font: 'sans5', size: 11.5, x: PX0, y: fy + 14, fill: C.mist }));
  fieldRows.push(h('rect', { x: fieldBoxX, y: fy, width: 50, height: 20, rx: 5, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.45 }));
  fieldRows.push(h('rect', { class: 'rfill', x: fieldBoxX + 4, y: fy + 4, width: 42, height: 12, rx: 3, fill: C.blush, style: `fill:${C.blush}` }));
  const swatches = [LAV, C.blush, C.pearl, CIRCLE];
  const popY = fy + 26;
  const pop = [h('rect', { x: PX0 + PW0 - 108, y: popY, width: 108, height: 28, rx: 8, fill: C.cosmic, stroke: C.lavender, 'stroke-opacity': 0.6 })];
  swatches.forEach((c, k) => pop.push(h('rect', { x: PX0 + PW0 - 102 + k * 25, y: popY + 5, width: 18, height: 18, rx: 4, fill: c, stroke: C.ink, 'stroke-width': 1 })));
  const blushSw = { x: PX0 + PW0 - 102 + 25 + 9, y: popY + 14 };
  pop.push(h('rect', { class: 'swr', x: blushSw.x - 12, y: popY + 2, width: 24, height: 24, rx: 6, stroke: C.pearl, 'stroke-width': 1.6, opacity: 0 }));
  css.push(steps('pop', [[60.8, 66.4]]), steps('swr', [[63.6, 66.4]]));
  fieldRows.push(h('g', { class: 'pop', opacity: 0 }, pop));
  body.push(h('g', { class: 'pp' }, fieldRows));
  if (popY + 28 > SY + SH) throw new Error('canvas: properties overflow');

  // click flashes
  css.push(flash('fl-rect', 8), flash('fl-fwd', 69.4), flash('fl-save', 75), `.fl-trash,.fl-circle,.fl-text,.fl-back,.fl-undo,.fl-redo{display:none}`);

  // ------------------------------------------------ cursor
  const rest = [436, 258];
  const at = (s, offset) => { const [cw, ch] = dims(s); return pt(s, ...offset(cw, ch)); };
  const br = (cw, ch) => [cw / 2, ch / 2];
  const rh = (cw, ch) => [0, -ch / 2 - 20];
  const fillChip = [fieldBoxX + 30, fy + 11];
  const CUR = [
    [0, rest], [3, rest], [8, [btn.rect.x + 18, bcy + 3]], [10, [btn.rect.x + 18, bcy + 3]], [15, [A.cx, A.cy]], [19, [A.cx, A.cy]],
    [31, [B.cx, B.cy]], [34, at(S.dragged, br)], [45, at(S.resized, br)], [48, at(S.resized, rh)], [56, at(S.rotated, rh)],
    [60, fillChip], [61.5, fillChip], [63.4, [blushSw.x, blushSw.y]], [64.5, [blushSw.x, blushSw.y]],
    [69, [btn.fwd.cx, bcy + 3]], [70.5, [btn.fwd.cx, bcy + 3]], [74.6, [save.x + 38, save.y + 12]], [76.5, [save.x + 38, save.y + 12]],
    [84, rest], [100, rest],
  ];
  const cf = {};
  for (const [k, [x, y]] of CUR) cf[k] = `transform:translate(${r(x, 2)}px,${r(y, 2)}px)`;
  css.push(tl('cur', cf), `.cur{transform-box:view-box;transform-origin:0 0}`);
  const clicks = [8, 15, 19, 34, 48, 60, 63.4, 69.4, 75, 84.2];
  const ring = {};
  ring[0] = 'opacity:0;transform:scale(.4)';
  for (const c of clicks) { ring[c] = 'opacity:0;transform:scale(.4)'; ring[r(c + 0.4, 2)] = 'opacity:.9;transform:scale(.6)'; ring[r(c + 2.4, 2)] = 'opacity:0;transform:scale(1.6)'; }
  ring[100] = 'opacity:0;transform:scale(.4)';
  css.push(tl('crg', ring, 'linear'), `.crg{transform-box:fill-box;transform-origin:50% 50%}`);
  body.push(h('g', { class: 'cur rm-hide' },
    h('circle', { class: 'crg', r: 9, stroke: C.blush, 'stroke-width': 1.6, opacity: 0 }),
    h('path', { d: 'M0 0V16.5L4.4 12.6L7.3 19L9.9 17.8L7.1 11.6H12.6Z', fill: C.pearl, stroke: C.ink, 'stroke-width': 1.1, 'stroke-linejoin': 'round' })));

  // base (reduced-motion) state: selected, saved, finished
  css.push('.ctop,.pph,.sv2,.pop,.swr{opacity:0}');
  return { css: css.join(''), body, alt };
}
