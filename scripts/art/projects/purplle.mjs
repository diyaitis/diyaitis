// Purplle Store Intelligence: top-down store floor with camera zones, abstract tracked visitors
// (ByteTrack ids + detection boxes), a breathing zone heatmap, events riding a Redis Streams
// conveyor, then consumer -> PostgreSQL -> FastAPI -> WebSocket -> live dashboard.
// Event names are the ones the pipeline emits (pipeline/event_generator.py); funnel stages are
// the five in api/services/funnel_service.py. No people, faces or footage are depicted.
import { C, h, r, kf, mix } from '../../lib/svg.mjs';
import { node, route, particles, cylinder, windowFrame, tag, status, pulse, cycleCss } from '../viz.mjs';

export const alt = 'a miniature top-down store floor with Skincare, Makeup, Backroom, Entrance and Billing zones watched by five cameras; abstract visitor dots carry dashed detection boxes and ByteTrack ids while the zone heatmap shifts; zone events (ENTRY, ZONE_ENTER, ZONE_DWELL, BILLING_QUEUE_JOIN) ride a Redis Streams lane to a session consumer, PostgreSQL and FastAPI, which streams over WebSocket to a live dashboard with a five-stage funnel and zone heatmap.';

// Floor zones (panel-local)
const Z = {
  skincare: { x: 16, y: 22, w: 112, h: 92, label: 'Skincare' },
  makeup: { x: 136, y: 22, w: 92, h: 92, label: 'Makeup' },
  backroom: { x: 236, y: 22, w: 60, h: 92, label: 'Back', staff: true },
  entrance: { x: 16, y: 206, w: 96, h: 78, label: 'Entrance' },
  billing: { x: 190, y: 206, w: 106, h: 78, label: 'Billing' },
};

function camera(x, y, rot, cls) {
  return h('g', { transform: `translate(${x} ${y}) rotate(${rot})`, class: cls },
    h('path', { d: 'M0 0L58 -22A62 62 0 0 1 58 22Z', fill: C.lavender, opacity: 0.1 }),
    h('rect', { x: -7, y: -5, width: 13, height: 10, rx: 2.5, fill: C.cosmic, stroke: C.lavender, 'stroke-width': 1.2 }),
    h('circle', { cx: 6, cy: 0, r: 2.6, fill: C.blush }));
}

/** Tracked visitor: dot + dashed detection box + track id, moved along a path. */
function visitor(T, d, id, { dur, begin = 0, fill = C.lavender }) {
  return h('g', { class: 'rm-hide' },
    h('circle', { r: 11, fill, opacity: 0.16 }),
    h('circle', { r: 4.6, fill }),
    h('rect', { x: -10, y: -10, width: 20, height: 20, rx: 2, stroke: C.blush, 'stroke-width': 1.1, 'stroke-dasharray': '3 2.4', class: 'dbox' }),
    T.text(id, { font: 'mono7', size: 11, x: 0, y: -14, anchor: 'middle', fill: C.rose }),
    h('animateMotion', { dur: `${dur}s`, begin: `${begin}s`, repeatCount: 'indefinite', path: d }));
}

export default function viz({ T, W, H }) {
  const css = [];
  const defs = [];
  const body = [];

  // ---------------- store floor
  body.push(h('rect', { x: 8, y: 12, width: 296, height: 280, rx: 16, fill: C.ink, 'fill-opacity': 0.7, stroke: C.lavender, 'stroke-opacity': 0.5, 'stroke-width': 1.3 }));
  // entrance gap in the outer wall
  body.push(h('path', { d: 'M8 236V262', stroke: C.midnight, 'stroke-width': 4 }));
  body.push(h('path', { d: 'M2 249H14', stroke: C.blush, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'marker-end': 'url(#arr)' }));

  // zones with heatmap fill
  const heatDur = [7.5, 9.2, 0, 8.4, 6.8];
  Object.entries(Z).forEach(([k, z], i) => {
    body.push(h('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 10, fill: C.cosmic, 'fill-opacity': 0.55, stroke: z.staff ? C.dusk : C.lavender, 'stroke-opacity': z.staff ? 0.7 : 0.45, 'stroke-dasharray': z.staff ? '4 3' : undefined }));
    if (!z.staff) body.push(h('rect', { x: z.x + 3, y: z.y + 3, width: z.w - 6, height: z.h - 6, rx: 8, fill: 'url(#heat)', class: `hm hm${i}`, style: `animation-duration:${heatDur[i]}s;animation-delay:${-i * 1.7}s` }));
    const top = z.y < 100;
    body.push(T.text(z.label, { font: 'mono5', size: 11.5, x: z.x + 9, y: top ? z.y + z.h - 10 : z.y + 18, fill: z.staff ? C.dusk : C.mist }));
  });
  defs.push(h('radialGradient', { id: 'heat', cx: 0.5, cy: 0.55, r: 0.6 },
    h('stop', { offset: 0, 'stop-color': C.blush, 'stop-opacity': 0.75 }),
    h('stop', { offset: 0.6, 'stop-color': C.blush, 'stop-opacity': 0.22 }),
    h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })));
  css.push(kf('hm', { 0: 'opacity:.15', 50: 'opacity:.85', 100: 'opacity:.15' }), '.hm{animation:hm 8s ease-in-out infinite}');
  // static heat (reduced motion keeps a readable heatmap)
  css.push('@media (prefers-reduced-motion:reduce){.hm0{opacity:.7}.hm1{opacity:.45}.hm3{opacity:.3}.hm4{opacity:.6}}');

  // shelves (decor)
  body.push(h('g', { stroke: C.lavender, 'stroke-opacity': 0.35, 'stroke-width': 3, 'stroke-linecap': 'round' },
    h('path', { d: 'M100 228V270' }), h('path', { d: 'M212 272H282' })));
  // staff member (filtered out of analytics)
  body.push(h('g', { class: 'rm-hide' },
    h('circle', { r: 4, fill: C.dusk }),
    h('path', { d: 'M-3 -3L3 3M3 -3L-3 3', stroke: C.mist, 'stroke-width': 1.1 }),
    h('animateMotion', { dur: '9s', repeatCount: 'indefinite', path: 'M252 64Q282 72 272 96Q256 100 252 64Z' })));
  body.push(T.text('staff', { font: 'mono5', size: 11, x: 248, y: 50, fill: C.dusk }));

  // cameras CAM_1..CAM_5 sweeping in turn
  body.push(camera(22, 28, 40, 'cm0'), camera(182, 26, 90, 'cm1'), camera(22, 278, -40, 'cm2'), camera(290, 28, 140, 'cm3'), camera(290, 278, -140, 'cm4'));
  css.push(cycleCss('cm', 5, 6, { on: 'opacity:1', off: 'opacity:.55' }));


  // tracked visitors (abstract dots, no people)
  const p1 = 'M32 248C46 196 40 150 70 92C96 70 110 120 150 150C190 176 226 214 244 244C250 260 200 272 120 262C70 256 40 262 32 248Z';
  const p2 = 'M60 262C80 206 130 176 176 92C190 66 210 84 204 120C196 170 120 196 90 230C76 246 66 256 60 262Z';
  const p3 = 'M44 236C110 222 190 236 236 250C262 258 262 230 232 222C176 200 116 160 84 186C64 202 52 222 44 236Z';
  body.push(visitor(T, p1, '#7', { dur: 15 }), visitor(T, p2, '#12', { dur: 12, begin: -4, fill: C.mist }), visitor(T, p3, '#23', { dur: 18, begin: -9, fill: C.rose }));
  css.push(kf('dbox', { 0: 'stroke-dashoffset:0', 100: 'stroke-dashoffset:10.8' }), '.dbox{animation:dbox 1.2s linear infinite}');
  // reduced-motion stand-ins at fixed positions
  body.push(h('g', { class: 'rm-show' },
    [[70, 66, '#7', C.lavender], [176, 62, '#12', C.mist], [252, 262, '#23', C.rose]].map(([x, y, id, f]) => h('g', { transform: `translate(${x} ${y})` },
      h('circle', { r: 4.6, fill: f }),
      h('rect', { x: -10, y: -10, width: 20, height: 20, rx: 2, stroke: C.blush, 'stroke-width': 1.1, 'stroke-dasharray': '3 2.4' }),
      T.text(id, { font: 'mono7', size: 11, x: 0, y: -14, anchor: 'middle', fill: C.rose })))));

  // ---------------- Redis Streams conveyor
  const LX = 318, LY = 30, LW = 312, LH = 36;
  body.push(T.text('YOLOv8 + ByteTrack', { font: 'mono7', size: 11.5, x: LX, y: 20, fill: C.rose }));
  const yw = T.measure('YOLOv8 + ByteTrack ', { font: 'mono7', size: 11.5 });
  body.push(T.text('→ Redis Streams', { font: 'mono7', size: 11.5, x: LX + yw, y: 20, fill: C.lavender }));
  body.push(h('rect', { x: LX, y: LY, width: LW, height: LH, rx: 18, fill: C.midnight, stroke: C.lavender, 'stroke-opacity': 0.55, 'stroke-width': 1.2 }));
  body.push(h('path', { d: `M${LX + 14} ${LY + LH / 2}H${LX + LW - 14}`, stroke: C.lavender, 'stroke-opacity': 0.18, 'stroke-dasharray': '2 6' }));
  defs.push(h('clipPath', { id: 'lane' }, h('rect', { x: LX + 4, y: LY + 2, width: LW - 8, height: LH - 4, rx: 16 })));
  const evs = ['ENTRY', 'ZONE_ENTER', 'ZONE_DWELL', 'BILLING_QUEUE_JOIN'];
  const packets = [];
  let px = 0;
  evs.forEach((e, i) => {
    const w = T.measure(e, { font: 'mono5', size: 11 }) + 16;
    packets.push(h('g', { transform: `translate(${r(px)} 0)` },
      h('rect', { x: 0, y: -10, width: r(w), height: 20, rx: 6, fill: i % 2 ? C.cosmic : mix('cosmic', 'blush', 0.25), stroke: i % 2 ? C.lavender : C.blush, 'stroke-opacity': 0.8 }),
      T.text(e, { font: 'mono5', size: 11, x: 8, y: 4, fill: C.pearl })));
    px += w + 14;
  });
  const period = px; // width of one packet set
  const set = (dx) => h('g', { transform: `translate(${r(dx)} 0)` }, packets);
  body.push(h('g', { 'clip-path': 'url(#lane)' },
    h('g', { transform: `translate(${LX} ${LY + LH / 2})` },
      h('g', { class: 'belt' }, set(-period), set(0), set(period)))));
  css.push(kf('belt', { 0: 'transform:translateX(0)', 100: `transform:translateX(${r(period)}px)` }), `.belt{animation:belt ${r(period / 34, 1)}s linear infinite}`);
  // floor -> stream
  body.push(route(`M304 ${LY + LH / 2}H${LX}`, { color: C.blush, opacity: 0.7, dash: '2 3' }));

  // ---------------- consumer -> postgres -> fastapi (right to left under the lane)
  const RY = 88, RH = 48;
  body.push(node(T, { x: 524, y: RY, w: 106, h: RH, label: 'consumer', sub: 'sessions', size: 13.5, subSize: 11.5 }));
  body.push(cylinder(464, RY - 2, 44, RH + 4));
  body.push(tag(T, 'Postgres', 486, RY - 8, { size: 11 }));
  body.push(node(T, { x: 318, y: RY, w: 118, h: RH, label: 'FastAPI', sub: 'funnel · heatmap', size: 13.5, subSize: 11.5 }));
  body.push(route(`M${LX + LW - 40} ${LY + LH}V${RY}`, { marker: true }));
  body.push(route(`M524 ${RY + RH / 2}H510`, { marker: true }));
  body.push(route(`M464 ${RY + RH / 2}H438`, { marker: true }));
  body.push(particles(`M${LX + LW - 40} ${LY + LH}V${RY}`, { count: 2, dur: 1.6, colors: [C.blush], rad: 2.6 }));
  body.push(particles(`M524 ${RY + RH / 2}H438`, { count: 2, dur: 2.4, colors: [C.lavender, C.pearl], rad: 2.6 }));
  body.push(status(T, 'POS match', 577, RY + RH + 18, { anchor: 'middle', size: 11, fill: C.midnight, stroke: C.blush, color: C.rose }));

  // ---------------- live dashboard over WebSocket
  const DX = 318, DY = 166, DW = 312, DH = 126;
  body.push(route(`M377 ${RY + RH}V${DY}`, { color: C.blush, opacity: 0.8, dash: '2 3' }));
  body.push(pulse(377, DY - 4, 6, { color: C.blush }));
  body.push(status(T, 'WebSocket', 386, RY + RH + 16, { size: 11, fill: C.midnight, stroke: C.blush, color: C.rose }));
  body.push(windowFrame(T, DX, DY, DW, DH, { title: 'dashboard · live' }));
  // five-stage funnel (entered, engaged, interested, converted, repeat)
  const stages = ['entered', 'engaged', 'interested', 'converted', 'repeat'];
  const widths = [150, 118, 92, 58, 30];
  stages.forEach((s, i) => {
    const y = DY + 32 + i * 18;
    body.push(T.text(s, { font: 'mono5', size: 11, x: DX + 12, y: y + 9, fill: C.mist }));
    body.push(h('rect', { x: DX + 92, y, width: widths[i], height: 11, rx: 5.5, fill: i === 3 ? C.blush : C.lavender, opacity: 0.9 - i * 0.08, class: 'bar', style: `animation-delay:${-i * 0.35}s` }));
  });
  css.push(kf('bar', { 0: 'transform:scaleX(.82)', 50: 'transform:scaleX(1)', 100: 'transform:scaleX(.82)' }), '.bar{animation:bar 5s ease-in-out infinite;transform-box:fill-box;transform-origin:left}');
  // zone heatmap tiles
  const hx = DX + 252, hy = DY + 32;
  body.push(T.text('zones', { font: 'mono5', size: 11, x: hx + 22, y: hy - 2 + 0, anchor: 'middle', fill: C.mist }));
  for (let i = 0; i < 4; i++) {
    body.push(h('rect', { x: hx + (i % 2) * 23, y: hy + 6 + Math.floor(i / 2) * 23, width: 20, height: 20, rx: 4, fill: C.blush, class: 'hm', style: `opacity:${[0.8, 0.4, 0.6, 0.3][i]};animation-duration:${[6, 8.5, 7.2, 9.4][i]}s;animation-delay:${-i * 1.3}s` }));
    body.push(h('rect', { x: hx + (i % 2) * 23, y: hy + 6 + Math.floor(i / 2) * 23, width: 20, height: 20, rx: 4, stroke: C.lavender, 'stroke-opacity': 0.5 }));
  }
  body.push(h('g', {}, h('circle', { cx: hx + 6, cy: DY + DH - 16, r: 3, fill: C.blush, class: 'live' }), T.text('live', { font: 'mono5', size: 11, x: hx + 14, y: DY + DH - 12, fill: C.rose })));
  css.push(kf('live', { 0: 'opacity:1', 50: 'opacity:.2', 100: 'opacity:1' }), '.live{animation:live 1.4s ease-in-out infinite}');

  return { css: css.join(''), defs, body, alt };
}
