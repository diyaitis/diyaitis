// EVE Diagnostics Booking: a booking token rides the state-machine rail
// (POST /bookings -> PENDING -> simulated payment -> HMAC webhook -> CONFIRMED), while below,
// three deliveries of the same event_id meet the webhook_events UNIQUE gate: the first is
// APPLIED, the repeats bounce back as duplicate: true and change nothing.
// Verified against README ("How the webhook stays idempotent"), app/models.py (unique event_id),
// app/services/bookings.py (ALLOWED_TRANSITIONS), app/worker.py / app/tasks.py, app/cache.py.
import { C, h, r, kf, mix } from '../../lib/svg.mjs';
import { node, tag, status, pulse } from '../viz.mjs';

export const alt = 'a booking token travels the state machine from POST /bookings to PENDING, through the simulated payment provider and an HMAC-SHA256-verified webhook, to CONFIRMED (FAILED and CANCELLED are the other final states); below, three deliveries of the same event_id reach the webhook_events unique-constraint gate: the first is applied once, the two repeats bounce back as duplicate: true with no second state change; a Celery worker sends the notification only after commit and Redis serves the catalogue cache.';

const T9 = 12; // shared timeline (s): rail and gate are synchronised

const check = (x, y, s = 1, color = C.blush) =>
  h('path', { d: `M${r(x - 4 * s)} ${r(y)}l${r(3 * s)} ${r(3 * s)}l${r(5.5 * s)} ${r(-6.5 * s)}`, stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });

function envelope(T, label) {
  return h('g', {},
    h('rect', { x: 0, y: -11, width: 32, height: 22, rx: 3, fill: C.pearl, stroke: C.line, 'stroke-width': 1.2 }),
    h('path', { d: 'M1 -10L16 2L31 -10', stroke: C.dusk, 'stroke-width': 1.3, fill: 'none', 'stroke-linejoin': 'round' }),
    h('circle', { cx: 16, cy: 4, r: 3.2, fill: C.blush }),
    T.text(label, { font: 'mono5', size: 11, x: 32, y: -16, anchor: 'end', fill: C.rose }));
}

function vial(x, y) {
  return h('g', { transform: `translate(${x} ${y}) rotate(18)` },
    h('rect', { x: -5, y: -14, width: 10, height: 28, rx: 5, fill: C.ink, stroke: C.lavender, 'stroke-width': 1.3 }),
    h('rect', { x: -4, y: 1, width: 8, height: 12, rx: 4, fill: C.blush, opacity: 0.85 }),
    h('rect', { x: -7, y: -17, width: 14, height: 5, rx: 2, fill: C.lavender }));
}

function gear(cx, cy, R = 11) {
  let d = '';
  const teeth = 8;
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth;
    const rad = i % 2 ? R : R + 3.4;
    const a1 = a - Math.PI / teeth / 2, a2 = a + Math.PI / teeth / 2;
    d += `${i ? 'L' : 'M'}${r(cx + rad * Math.cos(a1))} ${r(cy + rad * Math.sin(a1))}L${r(cx + rad * Math.cos(a2))} ${r(cy + rad * Math.sin(a2))}`;
  }
  return h('g', { class: 'gear' },
    h('path', { d: d + 'Z', fill: C.lavender, opacity: 0.9 }),
    h('circle', { cx, cy, r: 4, fill: C.ink }));
}

export default function viz({ T, W, H }) {
  const css = [];
  const body = [];

  // ================= state-machine rail (top band)
  const NY = 22, NH = 42, RAIL = 84;
  const stations = [
    { x: 6, w: 112, label: 'POST /bookings', mono: true },
    { x: 140, w: 92, label: 'PENDING', state: true },
    { x: 254, w: 128, label: 'POST /payments', sub: 'simulated provider' },
    { x: 404, w: 104, label: 'webhook', sub: 'HMAC-SHA256', hmac: true },
    { x: 530, w: 104, label: 'CONFIRMED', state: true, final: true },
  ];
  body.push(h('path', { d: `M30 ${RAIL}H610`, stroke: C.lavender, 'stroke-opacity': 0.35, 'stroke-width': 2, 'stroke-linecap': 'round' }));
  stations.forEach((s, i) => {
    const cx = s.x + s.w / 2;
    body.push(h('path', { d: `M${cx} ${NY + NH}V${RAIL}`, stroke: C.lavender, 'stroke-opacity': 0.35, 'stroke-dasharray': '2 3' }));
    body.push(h('circle', { cx, cy: RAIL, r: 4, fill: C.ink, stroke: C.lavender, 'stroke-width': 1.3 }));
    // highlight halo synced with the token
    body.push(h('rect', { x: s.x - 4, y: NY - 4, width: s.w + 8, height: NH + 8, rx: 16, fill: s.final ? C.blush : C.lavender, class: `st st${i}`, opacity: 0 }));
    if (s.state) {
      body.push(h('rect', { x: s.x, y: NY, width: s.w, height: NH, rx: NH / 2, fill: s.final ? mix('cosmic', 'blush', 0.22) : C.cosmic, stroke: s.final ? C.blush : C.lavender, 'stroke-width': 1.4 }));
      body.push(T.text(s.label, { font: 'mono7', size: 13, x: cx, y: NY + NH / 2 + 4.6, anchor: 'middle', fill: C.pearl, ls: 0.04 }));
    } else if (s.mono) {
      body.push(h('rect', { x: s.x, y: NY, width: s.w, height: NH, rx: 12, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.7, 'stroke-width': 1.3 }));
      body.push(T.text(s.label, { font: 'mono5', size: 12.5, x: cx, y: NY + NH / 2 + 4.5, anchor: 'middle', fill: C.pearl }));
    } else {
      body.push(node(T, { x: s.x, y: NY, w: s.w, h: NH, label: s.label, sub: s.sub, size: 13, subSize: 11 }));
    }
    if (s.hmac) body.push(check(s.x + s.w - 10, NY + 10, 0.8));
  });
  // timeline for token + station halos
  css.push(kf('tok', {
    0: 'transform:translateX(0);opacity:0', 3: 'opacity:1',
    10: 'transform:translateX(124px)', 22: 'transform:translateX(124px)',
    30: 'transform:translateX(256px)', 38: 'transform:translateX(256px)',
    46: 'transform:translateX(394px)', 54: 'transform:translateX(394px)',
    60: 'transform:translateX(520px)', 96: 'transform:translateX(520px);opacity:1', 100: 'transform:translateX(520px);opacity:0',
  }), `.tok{animation:tok ${T9}s ease-in-out infinite}`);
  const halo = [[0, 6], [10, 22], [30, 38], [46, 54], [60, 96]];
  halo.forEach(([a, b], i) => {
    css.push(kf(`st${i}`, { 0: 'opacity:0', [Math.max(a - 2, 0)]: 'opacity:0', [a]: 'opacity:.22', [b]: 'opacity:.22', [Math.min(b + 3, 100)]: 'opacity:0', 100: 'opacity:0' }) + `.st${i}{animation:st${i} ${T9}s ease-in-out infinite}`);
  });
  // token (booking capsule) rides the rail
  body.push(h('g', { transform: `translate(62 ${RAIL})` },
    h('g', { class: 'tok rm-hide' },
      h('rect', { x: -26, y: -10, width: 52, height: 20, rx: 10, fill: C.blush, stroke: C.pearl, 'stroke-width': 1.2 }),
      T.text('booking', { font: 'mono7', size: 11, x: 0, y: 4, anchor: 'middle', fill: C.midnight }))));
  // other final states branch from PENDING
  body.push(h('path', { d: `M186 ${RAIL + 4}V108H210`, stroke: C.dusk, 'stroke-width': 1.2, 'stroke-dasharray': '2 3' }));
  body.push(status(T, 'FAILED', 214, 108, { size: 11, fill: C.ink, stroke: C.dusk, color: C.mist }));
  body.push(status(T, 'CANCELLED', 286, 108, { size: 11, fill: C.ink, stroke: C.dusk, color: C.mist }));
  body.push(tag(T, 'final states', 384, 112, { size: 11, anchor: 'start', fill: C.dusk }));
  body.push(vial(612, 116));

  // ================= idempotency gate (lower band)
  const LY = 214; // envelope lane
  body.push(T.text('same event_id delivered 3×', { font: 'mono7', size: 11.5, x: 8, y: 146, fill: C.lavender }));
  body.push(node(T, { x: 6, y: LY - 26, w: 96, h: 52, label: 'provider', sub: 'retries', size: 13, subSize: 11 }));
  body.push(h('path', { d: `M104 ${LY}H282`, stroke: C.lavender, 'stroke-opacity': 0.3, 'stroke-dasharray': '3 5' }));
  // gate
  const GX = 292;
  body.push(T.text('webhook_events', { font: 'mono5', size: 11.5, x: GX, y: 160, anchor: 'middle', fill: C.mist }));
  body.push(h('rect', { x: GX - 6, y: 168, width: 12, height: 92, rx: 6, fill: C.cosmic, stroke: C.blush, 'stroke-width': 1.4 }));
  body.push(h('rect', { x: GX - 6, y: 168, width: 12, height: 92, rx: 6, fill: C.blush, class: 'gate rm-hide', opacity: 0 }));
  body.push(T.text('UNIQUE(event_id)', { font: 'mono7', size: 11, x: GX, y: 276, anchor: 'middle', fill: C.rose }));
  // passed side: one state change
  body.push(h('path', { d: `M${GX + 8} ${LY}H372`, stroke: C.blush, 'stroke-opacity': 0.55, 'stroke-width': 1.4, 'marker-end': 'url(#arr)' }));
  body.push(h('g', { class: 'applied' }, status(T, 'APPLIED', 380, LY, { size: 11.5, fill: mix('cosmic', 'blush', 0.22), stroke: C.blush, color: C.pearl }), check(452, LY - 1, 0.9, C.pearl)));
  body.push(T.text('1 state change', { font: 'mono5', size: 11, x: 380, y: LY + 28, fill: C.mist }));
  body.push(T.text('duplicate: true', { font: 'mono7', size: 11, x: 196, y: LY + 34, anchor: 'middle', fill: C.rose, cls: 'dup' }));
  body.push(T.text('no change', { font: 'mono5', size: 11, x: 196, y: LY + 50, anchor: 'middle', fill: C.mist, cls: 'dup' }));

  // three envelopes on one 9 s timeline: #1 passes, #2 and #3 bounce
  const start = 118;
  const hit = GX - 6 - 32 - start; // translate at which the envelope touches the gate
  // e1 reaches the gate while the token waits at "webhook", and passes as the token moves to CONFIRMED
  const e1 = { 0: 'transform:translateX(0);opacity:0', 30: 'transform:translateX(0);opacity:0', 33: 'opacity:1', 46: `transform:translateX(${hit}px)`, 50: `transform:translateX(${hit + 22}px);opacity:1`, 56: `transform:translateX(${hit + 60}px);opacity:0`, 100: `transform:translateX(${hit + 60}px);opacity:0` };
  const bounce = (s) => ({ 0: 'transform:translateX(0);opacity:0', [s]: 'transform:translateX(0);opacity:0', [s + 3]: 'opacity:1', [s + 12]: `transform:translateX(${hit}px)`, [s + 16]: `transform:translateX(${hit - 46}px);opacity:1`, [s + 20]: `transform:translateX(${hit - 60}px);opacity:0`, 100: `transform:translateX(${hit - 60}px);opacity:0` });
  css.push(kf('e1', e1), kf('e2', bounce(56)), kf('e3', bounce(76)));
  css.push(`.e1{animation:e1 ${T9}s ease-in-out infinite}.e2{animation:e2 ${T9}s ease-in-out infinite}.e3{animation:e3 ${T9}s ease-in-out infinite}`);
  ['e1', 'e2', 'e3'].forEach((c) => body.push(h('g', { transform: `translate(${start} ${LY})` }, h('g', { class: `${c} rm-hide` }, envelope(T, 'evt_001')))));
  // static stand-in (reduced motion): one envelope resting at the gate
  body.push(h('g', { class: 'rm-show' }, h('g', { transform: `translate(${start + hit - 50} ${LY})` }, envelope(T, 'evt_001'))));
  // gate flash on each duplicate, APPLIED / duplicate chips timed to the envelopes
  css.push(kf('gate', { 0: 'opacity:0', 67.5: 'opacity:0', 68: 'opacity:.75', 74: 'opacity:0', 87.5: 'opacity:0', 88: 'opacity:.75', 94: 'opacity:0', 100: 'opacity:0' }), `.gate{animation:gate ${T9}s linear infinite}`);
  css.push(kf('applied', { 0: 'opacity:.35', 47: 'opacity:.35', 50: 'opacity:1', 96: 'opacity:1', 100: 'opacity:.35' }), `.applied{animation:applied ${T9}s ease-in-out infinite}`);
  css.push(kf('dup', { 0: 'opacity:.25', 67: 'opacity:.25', 69: 'opacity:1', 78: 'opacity:1', 82: 'opacity:.25', 87: 'opacity:.25', 89: 'opacity:1', 97: 'opacity:1', 100: 'opacity:.25' }), `.dup{animation:dup ${T9}s ease-in-out infinite}`);

  // ================= side services
  const SX = 478, SW = 156;
  body.push(h('rect', { x: SX, y: 136, width: SW, height: 76, rx: 14, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.6, 'stroke-width': 1.2 }));
  body.push(gear(SX + 22, 157, 8));
  css.push(kf('gear', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }), '.gear{animation:gear 6s linear infinite;transform-box:fill-box;transform-origin:center}');
  body.push(T.text('Celery worker', { font: 'sans7', size: 13, x: SX + 42, y: 162, fill: C.pearl }));
  body.push(T.text('notify after commit', { font: 'mono5', size: 11, x: SX + 12, y: 184, fill: C.mist }));
  body.push(T.text('expire unpaid · 15 min', { font: 'mono5', size: 11, x: SX + 12, y: 200, fill: C.mist }));

  body.push(h('rect', { x: SX, y: 222, width: SW, height: 64, rx: 14, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.6, 'stroke-width': 1.2 }));
  body.push(h('g', { transform: `translate(${SX + 22} 243) scale(.8)` },
    h('path', { d: 'M-11 -6L0 -11L11 -6L0 -1Z', fill: C.blush }),
    h('path', { d: 'M-11 0L0 5L11 0M-11 6L0 11L11 6', stroke: C.lavender, 'stroke-width': 1.6, fill: 'none', 'stroke-linejoin': 'round' })));
  body.push(T.text('Redis cache', { font: 'sans7', size: 13, x: SX + 42, y: 248, fill: C.pearl }));
  body.push(T.text('X-Cache:', { font: 'mono5', size: 11, x: SX + 12, y: 271, fill: C.mist }));
  const xw = T.measure('X-Cache: ', { font: 'mono5', size: 11 });
  body.push(T.text('HIT', { font: 'mono7', size: 11, x: SX + 12 + xw, y: 271, fill: C.blush, cls: 'hit' }));
  body.push(T.text('MISS', { font: 'mono7', size: 11, x: SX + 12 + xw, y: 271, fill: C.lavender, cls: 'miss rm-hide' }));
  css.push(kf('hit', { 0: 'opacity:1', 70: 'opacity:1', 72: 'opacity:0', 98: 'opacity:0', 100: 'opacity:1' }), kf('miss', { 0: 'opacity:0', 70: 'opacity:0', 72: 'opacity:1', 98: 'opacity:1', 100: 'opacity:0' }));
  css.push('.hit{animation:hit 7s step-end infinite}.miss{animation:miss 7s step-end infinite;opacity:0}');
  body.push(pulse(SX + 22, 157, 12, { color: C.lavender }));

  return { css: css.join(''), body, alt };
}
