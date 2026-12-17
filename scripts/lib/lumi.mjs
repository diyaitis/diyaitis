// Lumi: an original celestial cat, the recurring character of the profile.
//
// Anatomy (fixed across every appearance, so she is always recognisably the same character):
//   lavender fur with a pale bib, blush inner ears / cheeks / nose, pearl paws, a pearl crescent
//   mark on the forehead, a blush collar with a crescent charm, ear tufts, and a long tail that
//   ends in a small four-point star.
// Local coordinates: origin = ground point under her centre, sitting height ~200 units.
// Every scene inlines Lumi through this function (SVG-as-image cannot reference other files).
import { C, h, r, kf, mix } from './svg.mjs';
import { sparkleD, crescentD } from './ornaments.mjs';

const OUT = C.line; // outline ink
const SW = 2.4; // outline width

/** Shared gradients for one Lumi instance (ids are namespaced). */
function lumiDefs(id) {
  return [
    h('radialGradient', { id: `${id}fur`, cx: 0.38, cy: 0.3, r: 0.85 },
      h('stop', { offset: 0, 'stop-color': C.furLight }),
      h('stop', { offset: 0.5, 'stop-color': C.fur }),
      h('stop', { offset: 1, 'stop-color': C.furShade })),
    h('linearGradient', { id: `${id}bib`, x1: 0, y1: 0, x2: 0, y2: 1 },
      h('stop', { offset: 0, 'stop-color': C.pearl }),
      h('stop', { offset: 1, 'stop-color': C.furLight })),
    h('linearGradient', { id: `${id}ear`, x1: 0, y1: 1, x2: 0, y2: 0 },
      h('stop', { offset: 0, 'stop-color': C.rose }),
      h('stop', { offset: 1, 'stop-color': C.blush })),
    h('linearGradient', { id: `${id}lid`, x1: 0, y1: 0, x2: 1, y2: 1 },
      h('stop', { offset: 0, 'stop-color': C.furLight }),
      h('stop', { offset: 1, 'stop-color': C.furDeep })),
    h('linearGradient', { id: `${id}eye`, x1: 0, y1: 0, x2: 0, y2: 1 },
      h('stop', { offset: 0, 'stop-color': C.midnight }),
      h('stop', { offset: 0.62, 'stop-color': C.cosmic }),
      h('stop', { offset: 1, 'stop-color': mix('lavender', 'blush', 0.4) })),
  ];
}

/** Animation CSS for one instance. Durations are offset by `seed` so Lumis never blink in sync. */
function lumiCss(id, seed = 0) {
  const blink = 5.2 + (seed % 3) * 0.9;
  const tail = 3.6 + (seed % 2) * 0.7;
  return (
    kf(`${id}bl`, { 0: 'transform:scaleY(1)', 93: 'transform:scaleY(1)', 95.5: 'transform:scaleY(.08)', 98: 'transform:scaleY(1)', 100: 'transform:scaleY(1)' }) +
    kf(`${id}tl`, { 0: 'transform:rotate(-6deg)', 50: 'transform:rotate(7deg)', 100: 'transform:rotate(-6deg)' }) +
    kf(`${id}br`, { 0: 'transform:scale(1,1)', 50: 'transform:scale(1.012,1.028)', 100: 'transform:scale(1,1)' }) +
    kf(`${id}hd`, { 0: 'transform:translateY(0)', 50: 'transform:translateY(-1.6px)', 100: 'transform:translateY(0)' }) +
    kf(`${id}ea`, { 0: 'transform:rotate(0)', 80: 'transform:rotate(0)', 83: 'transform:rotate(-9deg)', 86: 'transform:rotate(2deg)', 89: 'transform:rotate(0)', 100: 'transform:rotate(0)' }) +
    kf(`${id}wv`, { 0: 'transform:rotate(-4deg)', 50: 'transform:rotate(14deg)', 100: 'transform:rotate(-4deg)' }) +
    kf(`${id}tp`, { 0: 'transform:translateY(0)', 25: 'transform:translateY(-3.5px)', 50: 'transform:translateY(0)', 100: 'transform:translateY(0)' }) +
    kf(`${id}zz`, { 0: 'transform:translate(0,0) scale(.6);opacity:0', 20: 'opacity:.95', 100: 'transform:translate(18px,-46px) scale(1.15);opacity:0' }) +
    kf(`${id}pg`, { 0: 'transform:scaleX(1)', 70: 'transform:scaleX(1)', 80: 'transform:scaleX(-1)', 100: 'transform:scaleX(-1)' }) +
    `.${id}-bl{animation:${id}bl ${blink}s infinite;transform-box:fill-box;transform-origin:center}` +
    `.${id}-tl{animation:${id}tl ${tail}s ease-in-out infinite}` +
    `.${id}-br{animation:${id}br ${4 + (seed % 3) * 0.4}s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
    `.${id}-hd{animation:${id}hd ${4 + (seed % 3) * 0.4}s ease-in-out infinite}` +
    `.${id}-ea{animation:${id}ea ${7 + (seed % 4)}s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
    `.${id}-wv{animation:${id}wv 1.6s ease-in-out infinite}` +
    `.${id}-tp1{animation:${id}tp .52s ease-in-out infinite}` +
    `.${id}-tp2{animation:${id}tp .52s ease-in-out -.26s infinite}` +
    `.${id}-zz{animation:${id}zz 4.2s ease-out infinite;transform-box:fill-box;transform-origin:center}`
  );
}

// ------------------------------------------------------------------ parts

function ear(id, side, cls) {
  const s = side; // -1 left, 1 right
  const outer = `M${-48 * s} -146C${-51 * s} -168 ${-49 * s} -187 ${-41 * s} -203C${-31 * s} -196 ${-20 * s} -183 ${-11 * s} -171Z`;
  const inner = `M${-42 * s} -153C${-43.5 * s} -168 ${-42.5 * s} -181 ${-38.5 * s} -192C${-31 * s} -186 ${-25 * s} -178 ${-19 * s} -170Z`;
  const tuft = `M${-33 * s} -166q${-3 * s} -9 ${-1 * s} -17M${-27 * s} -168q${-1 * s} -7 ${2 * s} -12`;
  return h('g', { class: cls },
    h('path', { d: outer, fill: `url(#${id}fur)`, stroke: OUT, 'stroke-width': SW, 'stroke-linejoin': 'round' }),
    h('path', { d: inner, fill: `url(#${id}ear)` }),
    h('path', { d: tuft, stroke: C.pearl, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.85 }));
}

function eyes(id, { eyes: mode = 'open', look = [0, 0], blink = true }) {
  const [lx, ly] = look;
  const lids = h('path', { d: 'M-31 -143.5Q-21 -151 -10 -143.5M10 -143.5Q21 -151 31 -143.5M-31 -143.5l-4 -2.5M31 -143.5l4 -2.5', stroke: OUT, 'stroke-width': 2.1, 'stroke-linecap': 'round', fill: 'none' });
  if (mode === 'closed') {
    return h('path', { d: 'M-29 -133Q-20 -126.5 -11 -133M11 -133Q20 -126.5 29 -133M-29 -133l-3 -1.6M29 -133l3 -1.6', stroke: OUT, 'stroke-width': 2.4, 'stroke-linecap': 'round', fill: 'none' });
  }
  if (mode === 'happy') {
    return h('path', { d: 'M-29 -130Q-20 -140 -11 -130M11 -130Q20 -140 29 -130', stroke: OUT, 'stroke-width': 2.6, 'stroke-linecap': 'round', fill: 'none' });
  }
  if (mode === 'sleepy') {
    return h('g', {},
      h('path', { d: 'M-30 -134Q-20 -139 -10 -134Q-20 -127 -30 -134ZM10 -134Q20 -139 30 -134Q20 -127 10 -134Z', fill: `url(#${id}eye)` }),
      h('path', { d: 'M-31 -134.5Q-20 -140 -9 -134.5M9 -134.5Q20 -140 31 -134.5', stroke: OUT, 'stroke-width': 2.4, 'stroke-linecap': 'round', fill: 'none' }));
  }
  const one = (cx) => h('g', { class: blink ? `${id}-bl` : undefined },
    h('ellipse', { cx, cy: -133, rx: 10.5, ry: 12.5, fill: `url(#${id}eye)`, stroke: OUT, 'stroke-width': 1.4 }),
    h('circle', { cx: cx + 3.4 + lx, cy: -137.5 + ly, r: 3.9, fill: C.pearl }),
    h('circle', { cx: cx - 3.6 + lx, cy: -128 + ly, r: 1.7, fill: C.pearl, opacity: 0.9 }));
  return h('g', {}, one(-20), one(20), lids);
}

function face(id, opts) {
  const { mouth = 'smile', blushOn = true } = opts;
  const m = {
    smile: 'M0 -115.5V-111M-7.5 -110.5Q-3.8 -106 0 -110.5Q3.8 -106 7.5 -110.5',
    open: 'M0 -115.5V-112M-7 -111.5Q0 -100 7 -111.5Z',
    flat: 'M0 -115.5V-111.5M-5 -110.5H5',
    o: 'M0 -115.5V-112.5',
  }[mouth];
  return h('g', {},
    blushOn && h('ellipse', { cx: -33, cy: -116, rx: 7.5, ry: 4.3, fill: C.blush, opacity: 0.55 }),
    blushOn && h('ellipse', { cx: 33, cy: -116, rx: 7.5, ry: 4.3, fill: C.blush, opacity: 0.55 }),
    h('path', { d: 'M-4.6 -120.4Q0 -122 4.6 -120.4Q2.5 -116.2 0 -115.6Q-2.5 -116.2 -4.6 -120.4Z', fill: C.blush, stroke: OUT, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
    h('path', { d: m, stroke: OUT, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: mouth === 'open' ? C.rose : 'none' }),
    mouth === 'o' && h('ellipse', { cx: 0, cy: -107.5, rx: 3.2, ry: 3.8, fill: C.rose, stroke: OUT, 'stroke-width': 1.6 }),
    h('path', { d: 'M-41 -117L-65 -121M-41 -112.5L-64 -109M41 -117L65 -121M41 -112.5L64 -109', stroke: C.pearl, 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: 0.65 }),
    eyes(id, opts));
}

function head(id, opts) {
  const { tilt = 0, earTwitch = true } = opts;
  const skull = 'M-50 -132C-52 -162 -28 -177 0 -177C28 -177 52 -162 50 -132C50 -124 54 -118 58 -113C53 -112 50.5 -110.5 48 -108C40 -96 22 -91 0 -91C-22 -91 -40 -96 -48 -108C-50.5 -110.5 -53 -112 -58 -113C-54 -118 -50 -124 -50 -132Z';
  return h('g', { transform: tilt ? `rotate(${tilt} 0 -110)` : undefined },
    ear(id, -1),
    ear(id, 1, earTwitch ? `${id}-ea` : undefined),
    h('path', { d: skull, fill: `url(#${id}fur)`, stroke: OUT, 'stroke-width': SW, 'stroke-linejoin': 'round' }),
    h('path', { d: 'M-22 -99C-12 -93 12 -93 22 -99C14 -95.5 -14 -95.5 -22 -99Z', fill: C.furLight, opacity: 0.7 }),
    // forehead crescent: the signature mark
    h('path', { d: crescentD(0, -158, 7, 0.45, -40), fill: C.pearl }),
    h('path', { d: sparkleD(9.5, -166, 2.6), fill: C.rose }),
    face(id, opts));
}

function tail(id, { cls = true, d = 'M44 -16C80 -12 96 -38 87 -64C82 -79 90 -95 104 -98' } = {}) {
  const tip = d.match(/(-?[\d.]+) (-?[\d.]+)$/);
  const [tx, ty] = tip ? [Number(tip[1]), Number(tip[2])] : [104, -98];
  return h('g', { class: cls ? `${id}-tl` : undefined, style: 'transform-origin:44px -16px' },
    h('path', { d, stroke: OUT, 'stroke-width': 17, 'stroke-linecap': 'round', fill: 'none' }),
    h('path', { d, stroke: C.fur, 'stroke-width': 12.4, 'stroke-linecap': 'round', fill: 'none' }),
    h('path', { d, stroke: C.furLight, 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', opacity: 0.45, transform: 'translate(-1.5 -1.5)' }),
    h('path', { d: sparkleD(tx, ty, 11, 0.26), fill: C.pearl, stroke: OUT, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
}

function collar() {
  return h('g', {},
    h('path', { d: 'M-28 -98Q0 -85 28 -98', stroke: C.blush, 'stroke-width': 5.5, 'stroke-linecap': 'round', fill: 'none' }),
    h('path', { d: crescentD(0, -84.5, 6.2, 0.45, -30), fill: C.pearl, stroke: OUT, 'stroke-width': 1.1 }),
    h('circle', { cx: 0, cy: -91, r: 1.8, fill: C.pearl }));
}

const paw = (x, y, rot = 0) =>
  h('g', { transform: `translate(${r(x)} ${r(y)}) rotate(${rot})` },
    h('ellipse', { cx: 0, cy: 0, rx: 12, ry: 8, fill: C.pearl, stroke: OUT, 'stroke-width': 2 }),
    h('path', { d: 'M-4 -1.5V3M4 -1.5V3', stroke: mix('pearl', 'cosmic', 0.35), 'stroke-width': 1.3, 'stroke-linecap': 'round' }));

/** Arm drawn as an outlined capsule from shoulder to a pearl paw. */
function arm(x1, y1, x2, y2, { cls, origin, beans = false } = {}) {
  const d = `M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`;
  return h('g', { class: cls, style: origin ? `transform-origin:${origin}` : undefined },
    h('path', { d, stroke: OUT, 'stroke-width': 19, 'stroke-linecap': 'round' }),
    h('path', { d, stroke: C.fur, 'stroke-width': 14.6, 'stroke-linecap': 'round' }),
    h('circle', { cx: r(x2), cy: r(y2), r: 9.6, fill: C.pearl, stroke: OUT, 'stroke-width': 2 }),
    beans && h('g', { fill: C.blush }, h('circle', { cx: r(x2), cy: r(y2 + 1.5), r: 3.1 }), h('circle', { cx: r(x2 - 4.2), cy: r(y2 - 3.4), r: 1.5 }), h('circle', { cx: r(x2), cy: r(y2 - 5), r: 1.5 }), h('circle', { cx: r(x2 + 4.2), cy: r(y2 - 3.4), r: 1.5 })));
}

const LEG = (s) => `M${9 * s} -60C${8 * s} -42 ${7 * s} -24 ${7 * s} -9H${27 * s}C${26 * s} -26 ${26 * s} -44 ${25 * s} -62C${20 * s} -66 ${13 * s} -66 ${9 * s} -60Z`;

function sittingBody(id, { legs = 'both' } = {}) {
  const body = 'M-26 -99C-45 -89 -55 -61 -55 -35C-55 -14 -42 0 -18 0H18C42 0 55 -14 55 -35C55 -61 45 -89 26 -99Z';
  return h('g', {},
    h('ellipse', { cx: -40, cy: -19, rx: 22, ry: 19, fill: `url(#${id}fur)`, stroke: OUT, 'stroke-width': SW }),
    h('ellipse', { cx: 40, cy: -19, rx: 22, ry: 19, fill: `url(#${id}fur)`, stroke: OUT, 'stroke-width': SW }),
    h('path', { d: body, fill: `url(#${id}fur)`, stroke: OUT, 'stroke-width': SW, 'stroke-linejoin': 'round' }),
    h('path', { d: 'M-21 -95C-27 -70 -22 -43 0 -33C22 -43 27 -70 21 -95C12 -88 -12 -88 -21 -95Z', fill: `url(#${id}bib)`, opacity: 0.95 }),
    (legs === 'feet' || legs === 'right' || legs === 'none-feet') && paw(-44, -5, -6),
    (legs === 'feet' || legs === 'left' || legs === 'none-feet') && paw(44, -5, 6),
    (legs === 'both' || legs === 'left') && h('g', {},
      h('path', { d: LEG(-1), fill: C.fur, stroke: OUT, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
      paw(-17, -6)),
    (legs === 'both' || legs === 'right') && h('g', {},
      h('path', { d: LEG(1), fill: C.fur, stroke: OUT, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
      paw(17, -6)));
}

// ------------------------------------------------------------------ props

function laptop(id) {
  return h('g', {},
    h('ellipse', { cx: 0, cy: -104, rx: 60, ry: 22, fill: C.blush, opacity: 0.16 }),
    h('path', { d: 'M-60 -46L-51 -98H51L60 -46Z', fill: `url(#${id}lid)`, stroke: OUT, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
    h('path', { d: 'M-51 -98H51', stroke: C.pearl, 'stroke-width': 1.4, opacity: 0.55 }),
    h('path', { d: sparkleD(0, -73, 9), fill: C.pearl, opacity: 0.95 }),
    h('circle', { cx: 0, cy: -73, r: 15, stroke: C.pearl, 'stroke-width': 1, opacity: 0.35 }),
    h('rect', { x: -76, y: -48, width: 152, height: 10, rx: 5, fill: C.dusk, stroke: OUT, 'stroke-width': 2 }));
}

function book(cls) {
  return h('g', { transform: 'translate(0 8) scale(1.32)' },
    h('path', { d: 'M-34 -58Q-17 -66 0 -58V-24Q-17 -32 -34 -24Z', fill: C.pearl, stroke: OUT, 'stroke-width': 1.8 }),
    h('path', { d: 'M34 -58Q17 -66 0 -58V-24Q17 -32 34 -24Z', fill: C.rose, stroke: OUT, 'stroke-width': 1.8 }),
    h('path', { d: 'M-28 -52Q-17 -57 -6 -52M-28 -45Q-17 -50 -6 -45M-28 -38Q-17 -43 -6 -38', stroke: C.dusk, 'stroke-width': 1.2, opacity: 0.7 }),
    h('g', { class: cls, style: 'transform-origin:0px -40px' },
      h('path', { d: 'M0 -58Q14 -64 28 -57V-26Q14 -32 0 -24Z', fill: C.pearl, stroke: OUT, 'stroke-width': 1.4, opacity: 0.92 })));
}

function wateringCan() {
  return h('g', {},
    h('path', { d: 'M-18 -16H14L10 12H-14Z', fill: C.blush, stroke: OUT, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
    h('path', { d: 'M14 -8L40 -26', stroke: OUT, 'stroke-width': 6, 'stroke-linecap': 'round' }),
    h('path', { d: 'M14 -8L40 -26', stroke: C.blush, 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
    h('path', { d: 'M36 -31l9 2l-4 8z', fill: C.rose, stroke: OUT, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }),
    h('path', { d: 'M-16 -16Q-2 -36 12 -16', stroke: OUT, 'stroke-width': 2.4, fill: 'none' }),
    h('path', { d: sparkleD(-2, -2, 5), fill: C.pearl }));
}

function magnifier() {
  return h('g', {},
    h('path', { d: 'M12 12L30 30', stroke: OUT, 'stroke-width': 8, 'stroke-linecap': 'round' }),
    h('path', { d: 'M12 12L30 30', stroke: C.blush, 'stroke-width': 4.4, 'stroke-linecap': 'round' }),
    h('circle', { cx: 0, cy: 0, r: 17, fill: C.pearl, 'fill-opacity': 0.18, stroke: C.pearl, 'stroke-width': 3.2 }),
    h('circle', { cx: 0, cy: 0, r: 17, stroke: OUT, 'stroke-width': 1, fill: 'none' }),
    h('path', { d: 'M-9 -6Q-6 -11 -1 -12', stroke: C.pearl, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.9 }));
}

// ------------------------------------------------------------------ poses

/**
 * lumi({ id, x, y, scale, state }) -> { svg, defs, css }
 * states: hello, coding, reading, celebrate, garden, inspect, stargaze, reach, goodbye, sit, sleeping
 */
export function lumi({ id = 'lm', x = 0, y = 0, scale = 1, state = 'sit', seed = 0, flip = false, animate = true } = {}) {
  const defs = lumiDefs(id);
  const css = animate ? lumiCss(id, seed) : '';
  const tf = `translate(${r(x)} ${r(y)}) scale(${flip ? -scale : scale} ${scale})`;

  if (state === 'sleeping') return { svg: h('g', { transform: tf }, sleepingPose(id)), defs, css };

  const headOpts = { mouth: 'smile', eyes: 'open', look: [0, 0], tilt: 0 };
  let legs = 'both';
  const front = [];
  const back = [];
  const mid = [];
  switch (state) {
    case 'hello':
    case 'goodbye':
      legs = 'left';
      headOpts.tilt = state === 'hello' ? -6 : -4;
      headOpts.eyes = state === 'goodbye' ? 'happy' : 'open';
      headOpts.mouth = state === 'hello' ? 'open' : 'smile';
      mid.push(arm(31, -80, 62, -134, { cls: `${id}-wv`, origin: '31px -80px', beans: true }));
      break;
    case 'coding':
      headOpts.look = [-0.5, 2.2];
      headOpts.tilt = 3;
      legs = 'feet';
      front.push(laptop(id));
      front.push(h('g', { class: `${id}-tp1` }, paw(-26, -46, -8)));
      front.push(h('g', { class: `${id}-tp2` }, paw(26, -46, 8)));
      break;
    case 'reading':
      headOpts.look = [-0.5, 2.5];
      headOpts.tilt = -5;
      headOpts.mouth = 'smile';
      legs = 'feet';
      front.push(h('g', { transform: 'translate(0 -16)' }, book(`${id}-pg`), paw(-46, -34, -30), paw(46, -34, 30)));
      break;
    case 'celebrate':
      legs = 'feet';
      headOpts.eyes = 'happy';
      headOpts.mouth = 'open';
      mid.push(arm(-31, -80, -76, -136, { beans: true }));
      mid.push(arm(31, -80, 76, -136, { beans: true }));
      break;
    case 'garden':
      legs = 'left';
      headOpts.look = [2.5, 2];
      headOpts.tilt = 6;
      front.push(h('g', { transform: 'translate(86 -82) rotate(16) scale(1.35)' }, wateringCan()));
      front.push(arm(30, -78, 66, -92));
      break;
    case 'inspect':
      legs = 'left';
      headOpts.tilt = 9;
      headOpts.look = [2.5, -0.5];
      headOpts.mouth = 'o';
      front.push(h('g', { transform: 'translate(84 -134) rotate(-8)' }, magnifier()));
      front.push(arm(30, -78, 62, -108));
      break;
    case 'stargaze':
      headOpts.tilt = -10;
      headOpts.look = [1.5, -3];
      headOpts.mouth = 'o';
      break;
    case 'reach':
      legs = 'left';
      headOpts.tilt = -12;
      headOpts.look = [2, -3.2];
      headOpts.mouth = 'open';
      mid.push(arm(31, -80, 64, -150, { beans: true, cls: `${id}-wv`, origin: '31px -80px' }));
      break;
    default:
      break;
  }

  const svg = h('g', { transform: tf },
    h('ellipse', { cx: 6, cy: 1, rx: 74, ry: 7, fill: C.midnight, opacity: 0.45 }),
    tail(id, { cls: animate }),
    back,
    h('g', { class: animate ? `${id}-br` : undefined }, sittingBody(id, { legs })),
    collar(),
    mid,
    h('g', { class: animate ? `${id}-hd` : undefined }, head(id, { ...headOpts, earTwitch: animate })),
    front);
  return { svg, defs, css };
}

/** Curled-up sleeping pose (used on the crescent moon). */
function sleepingPose(id) {
  const body = 'M-78 -8C-84 -40 -52 -66 -6 -66C42 -66 80 -46 80 -20C80 -4 66 4 40 4H-56C-70 4 -76 0 -78 -8Z';
  const tailD = 'M70 -6C92 -6 98 18 72 22C40 26 -10 24 -46 18';
  return h('g', {},
    h('ellipse', { cx: 0, cy: 6, rx: 88, ry: 7, fill: C.midnight, opacity: 0.4 }),
    h('g', { class: `${id}-br` },
      h('path', { d: body, fill: `url(#${id}fur)`, stroke: OUT, 'stroke-width': SW, 'stroke-linejoin': 'round' }),
      h('path', { d: 'M8 -58C34 -60 58 -48 64 -32', stroke: C.furLight, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.6 })),
    h('g', {},
      h('path', { d: tailD, stroke: OUT, 'stroke-width': 16, 'stroke-linecap': 'round', fill: 'none' }),
      h('path', { d: tailD, stroke: C.fur, 'stroke-width': 11.6, 'stroke-linecap': 'round', fill: 'none' }),
      h('path', { d: sparkleD(-48, 18, 10, 0.26), fill: C.pearl, stroke: OUT, 'stroke-width': 1.5 })),
    h('g', { transform: 'translate(-30 92) scale(.86)' },
      ear(id, -1),
      ear(id, 1, `${id}-ea`),
      h('path', { d: 'M-50 -132C-52 -162 -28 -177 0 -177C28 -177 52 -162 50 -132C50 -124 54 -118 58 -113C53 -112 50.5 -110.5 48 -108C40 -96 22 -91 0 -91C-22 -91 -40 -96 -48 -108C-50.5 -110.5 -53 -112 -58 -113C-54 -118 -50 -124 -50 -132Z', fill: `url(#${id}fur)`, stroke: OUT, 'stroke-width': SW, 'stroke-linejoin': 'round' }),
      h('path', { d: crescentD(0, -158, 7, 0.45, -40), fill: C.pearl }),
      face(id, { eyes: 'closed', mouth: 'smile' }),
      paw(-22, -88, -10), paw(20, -88, 10)),
    h('g', { class: 'rm-hide' },
      ['z', 'z', 'z'].map((_, i) => h('path', {
        class: `${id}-zz`, style: `animation-delay:${-i * 1.4}s`,
        d: `M${-6 + i * 3} ${-92 - i * 4}h8l-8 9h8`, stroke: C.pearl, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none',
      }))));
}

export const LUMI_STATES = ['hello', 'coding', 'reading', 'celebrate', 'garden', 'inspect', 'stargaze', 'reach', 'goodbye', 'sleeping'];
