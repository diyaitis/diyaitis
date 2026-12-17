// Standalone Lumi state portraits (assets/mascot/lumi-<state>.svg).
// The same lumi() component is inlined by every scene; these files document each state and are
// used by DESIGN.md and by the generated mascot-status card.
import { C, h, doc, writeAtomic, kf, r } from '../lib/svg.mjs';
import { lumi, LUMI_STATES } from '../lib/lumi.mjs';
import { starfield, TWINKLE_CSS, sparkleD, crescentD, flower } from '../lib/ornaments.mjs';

const LABELS = {
  hello: 'Lumi waving hello',
  coding: 'Lumi typing on a miniature laptop',
  reading: 'Lumi reading a miniature book',
  celebrate: 'Lumi celebrating a successful build',
  garden: 'Lumi watering the contribution garden',
  inspect: 'Lumi inspecting an engineering diagram with a magnifying glass',
  stargaze: 'Lumi watching falling stars',
  reach: 'Lumi chasing a glowing butterfly',
  goodbye: 'Lumi waving goodbye',
  sleeping: 'Lumi asleep on a crescent moon',
};

/** Extra scenery per state, drawn in the 320x320 portrait space (Lumi stands at 160,276). */
export function stateProps(state, id) {
  const css = [];
  const body = [];
  const front = [];
  if (state === 'reach') {
    css.push(kf(`${id}bf`, { 0: 'transform:translate(0,0)', 25: 'transform:translate(26px,-14px)', 50: 'transform:translate(8px,-30px)', 75: 'transform:translate(-20px,-12px)', 100: 'transform:translate(0,0)' }));
    css.push(kf(`${id}wg`, { 0: 'transform:scaleX(1)', 50: 'transform:scaleX(.35)', 100: 'transform:scaleX(1)' }));
    css.push(`.${id}bf{animation:${id}bf 7s ease-in-out infinite}.${id}wg{animation:${id}wg .38s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}`);
    front.push(butterfly(200, 70, id));
  }
  if (state === 'stargaze' || state === 'celebrate') {
    css.push(kf(`${id}fs`, { 0: 'transform:translate(0,0);opacity:0', 10: 'opacity:1', 60: 'transform:translate(-90px,70px);opacity:0', 100: 'transform:translate(-90px,70px);opacity:0' }));
    css.push(`.${id}fs{animation:${id}fs 6s ease-in infinite}`);
    [[260, 40, 0], [300, 90, -2.2], [230, 20, -4.1]].forEach(([x, y, d]) =>
      front.push(h('g', { class: `${id}fs rm-hide`, style: `animation-delay:${d}s` },
        h('path', { d: `M${x} ${y}l30 -23`, stroke: C.rose, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.7 }),
        h('path', { d: sparkleD(x, y, 5), fill: C.pearl }))));
  }
  if (state === 'celebrate') {
    css.push(kf(`${id}cf`, { 0: 'transform:translateY(0) rotate(0);opacity:1', 100: 'transform:translateY(60px) rotate(220deg);opacity:0' }));
    css.push(`.${id}cf{animation:${id}cf 2.6s ease-in infinite;transform-box:fill-box;transform-origin:center}`);
    [[70, 40, C.blush], [110, 22, C.pearl], [215, 26, C.lavender], [250, 52, C.rose], [150, 12, C.mist], [190, 8, C.blush]].forEach(([x, y, f], i) =>
      front.push(h('path', { class: `${id}cf rm-hide`, style: `animation-delay:${-i * 0.43}s`, d: sparkleD(x, y, 5 + (i % 3)), fill: f })));
  }
  if (state === 'garden') {
    css.push(kf(`${id}dr`, { 0: 'transform:translateY(0);opacity:0', 15: 'opacity:1', 100: 'transform:translateY(44px);opacity:0' }));
    css.push(`.${id}dr{animation:${id}dr 1.4s linear infinite}`);
    [0, 1, 2].forEach((i) => body.push(h('ellipse', { class: `${id}dr rm-hide`, style: `animation-delay:${-i * 0.45}s`, cx: 262 + i * 6, cy: 196, rx: 1.8, ry: 3, fill: C.mist })));
    [[250, 272, 1.3], [282, 270, 1.05], [300, 274, 0.85]].forEach(([x, y, s]) => body.push(
      h('path', { d: `M${x} ${y}V${y - 26 * s}`, stroke: C.dusk, 'stroke-width': 2 }),
      flower(x, y - 30 * s, s * 1.4, { petal: C.blush, core: C.pearl })));
  }
  if (state === 'inspect') {
    body.push(h('g', { opacity: 0.85 },
      h('rect', { x: 226, y: 196, width: 80, height: 70, rx: 8, fill: C.ink, stroke: C.lavender, 'stroke-width': 1.4 }),
      h('path', { d: 'M240 214h20M240 226h34M240 238h14', stroke: C.mist, 'stroke-width': 2, 'stroke-linecap': 'round' }),
      h('circle', { cx: 288, cy: 248, r: 8, stroke: C.blush, 'stroke-width': 2 }),
      h('path', { d: 'M262 248H280', stroke: C.blush, 'stroke-width': 2 })));
  }
  return { css: css.join(''), body, front };
}

export function butterfly(x, y, id) {
  const wing = (s) => h('path', { d: `M0 0C${s * 6} -16 ${s * 20} -16 ${s * 18} -4C${s * 17} 4 ${s * 8} 6 0 2C${s * 10} 6 ${s * 14} 14 ${s * 8} 16C${s * 3} 17 0 10 0 2Z`, fill: s < 0 ? C.blush : C.rose, stroke: C.pearl, 'stroke-width': 0.8, opacity: 0.95 });
  return h('g', { transform: `translate(${x} ${y})` },
    h('g', { class: `${id}bf` },
      h('circle', { r: 16, fill: C.blush, opacity: 0.18 }),
      h('g', { class: `${id}wg` }, wing(-1), wing(1)),
      h('path', { d: 'M0 -6V10M0 -6l-4 -6M0 -6l4 -6', stroke: C.pearl, 'stroke-width': 1.3, 'stroke-linecap': 'round' })));
}

/** A Lumi state composed in the 320x320 portrait space, without a backdrop (reused by generated cards). */
export function portrait(state, { id = 'lm', seed = 0 } = {}) {
  const L = state === 'sleeping'
    ? lumi({ id, x: 168, y: 214, scale: 0.92, state, seed })
    : lumi({ id, x: 150, y: 276, scale: 1, state, seed });
  const extra = stateProps(state, `${id}p`);
  const moon = state === 'sleeping' ? h('path', { d: crescentD(160, 168, 118, 0.5, -90), fill: `url(#${id}moon)` }) : '';
  return {
    css: L.css + extra.css,
    defs: [L.defs, h('linearGradient', { id: `${id}moon`, x1: 0, y1: 0, x2: 1, y2: 1 }, h('stop', { offset: 0, 'stop-color': C.pearl }), h('stop', { offset: 1, 'stop-color': C.blush }))],
    body: [moon, extra.body, L.svg, extra.front],
    label: LABELS[state],
  };
}

export function buildMascots() {
  const files = [];
  LUMI_STATES.forEach((state, i) => {
    const W = 320, H = 320;
    const P = portrait(state, { id: 'lm', seed: i });
    const svg = doc({
      w: W, h: H,
      title: LABELS[state],
      desc: `Original mascot artwork: ${LABELS[state]}. Lumi is a lavender celestial cat with a pearl crescent mark, blush collar and a star-tipped tail.`,
      css: TWINKLE_CSS + P.css,
      defs: [P.defs,
        h('radialGradient', { id: 'bg', cx: 0.5, cy: 0.42, r: 0.7 }, h('stop', { offset: 0, 'stop-color': C.cosmic }), h('stop', { offset: 1, 'stop-color': C.midnight }))],
      body: [
        h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 36, fill: 'url(#bg)', stroke: C.lavender, 'stroke-opacity': 0.45, 'stroke-width': 1.5 }),
        starfield({ x: 14, y: 14, w: W - 28, h: 150, count: 26, sparkles: 4, seed: 30 + i }),
        P.body,
      ],
    });
    files.push(writeAtomic(`assets/mascot/lumi-${state}.svg`, svg));
  });
  return files;
}

export { LABELS as MASCOT_LABELS };
