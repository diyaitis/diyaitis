// Lenny Growth Assistant: transcripts -> chunks -> pgvector (HNSW) -> orchestrator/router -> cited answer + artifact.
import { C, h, r, kf, mix } from '../../lib/svg.mjs';
import { sparkleD } from '../../lib/ornaments.mjs';
import { node, route, particles, cylinder, sheet, windowFrame, tag, status, pulse, spark, cycleCss } from '../viz.mjs';

export const alt = 'podcast transcripts are chunked and embedded into pgvector; a rule-based router picks the QA, Ship 30 or artifact skill; retrieved chunks flow to the LLM layer (Ollama, Anthropic or OpenAI, with fallback) and a cited answer and a sandboxed artifact appear in the chat panel.';

export default function viz({ T, W, H }) {
  const css = [];
  const body = [];

  // ---------------- ingestion row
  // transcripts
  body.push(h('g', {}, sheet(30, 40, 38, 48, { fill: mix('pearl', 'lavender', 0.25) }), sheet(38, 34, 38, 48, { fill: mix('pearl', 'lavender', 0.12) }), sheet(46, 28, 38, 48)));
  body.push(h('path', { d: 'M52 62v10M58 58v18M64 64v6M70 60v14', stroke: C.blush, 'stroke-width': 2.2, 'stroke-linecap': 'round', class: 'wave' }));
  body.push(tag(T, 'transcripts', 62, 114));

  // chunks grid (sequential light-up)
  const cells = [];
  for (let i = 0; i < 12; i++) {
    const cx = 128 + (i % 4) * 19, cy = 32 + Math.floor(i / 4) * 17;
    cells.push(h('rect', { x: cx, y: cy, width: 15, height: 12, rx: 3, fill: i % 3 === 0 ? C.blush : C.lavender, class: 'chunk', style: `animation-delay:${r(i * 0.18, 2)}s` }));
  }
  body.push(h('rect', { x: 118, y: 22, width: 96, height: 70, rx: 12, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.55 }), cells);
  body.push(tag(T, 'chunker', 166, 114));
  css.push(kf('chunk', { 0: 'opacity:.25', 20: 'opacity:1', 60: 'opacity:1', 100: 'opacity:.25' }), '.chunk{animation:chunk 4.2s ease-in-out infinite}');
  css.push(kf('wave', { 0: 'transform:scaleY(.6)', 50: 'transform:scaleY(1.1)', 100: 'transform:scaleY(.6)' }), '.wave{animation:wave 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}');

  // pgvector cylinder with HNSW neighbours
  body.push(cylinder(250, 18, 96, 86));
  const pts = [[268, 52], [282, 70], [300, 48], [318, 76], [330, 58], [292, 88], [312, 92], [276, 84]];
  const q = [304, 66];
  body.push(pts.map(([x, y]) => h('circle', { cx: x, cy: y, r: 2.6, fill: C.mist })));
  body.push([[300, 48], [318, 76], [282, 70]].map(([x, y], i) => h('path', { d: `M${q[0]} ${q[1]}L${x} ${y}`, stroke: C.blush, 'stroke-width': 1.4, class: 'nn', style: `animation-delay:${i * 0.25}s` })));
  body.push(h('path', { d: sparkleD(q[0], q[1], 6.5), fill: C.blush }));
  css.push(kf('nn', { 0: 'stroke-dashoffset:30;opacity:0', 30: 'opacity:1', 50: 'stroke-dashoffset:0', 85: 'stroke-dashoffset:0;opacity:1', 100: 'opacity:0' }), '.nn{stroke-dasharray:30;animation:nn 4s ease-in-out infinite}');

  // ---------------- orchestration row
  const ox = 116, oy = 164, ow = 222, oh = 66;
  body.push(node(T, { x: ox, y: oy, w: ow, h: oh, label: 'AgentOrchestrator', sub: 'rule-based skill router', glow: true }));
  // skills
  const skills = ['QA', 'Ship 30', 'Artifact'];
  let sx = ox + 2;
  skills.forEach((s, i) => {
    const w = T.measure(s, { font: 'mono5', size: 12.5 }) + 20;
    body.push(status(T, s, sx, oy + oh + 22, { cls: `sk${i}`, fill: C.cosmic, stroke: C.blush }));
    sx += w + 8;
  });
  css.push(cycleCss('sk', 3, 7.5, { on: 'opacity:1', off: 'opacity:.35' }));

  // provider layer with fallback
  const prov = ['ollama', 'anthropic', 'openai'];
  body.push(h('rect', { x: 22, y: 112 + 150, width: 66, height: 0 }));
  body.push(tag(T, 'LLM providers', 46, 164, { size: 12 }));
  prov.forEach((pv, i) => {
    body.push(status(T, pv, 8, 186 + i * 28, { size: 12, cls: i === 0 ? 'pv0' : undefined, fill: C.ink }));
  });
  body.push(h('path', { d: 'M82 186C92 186 92 214 82 214', stroke: C.blush, 'stroke-width': 1.3, 'stroke-dasharray': '2 3', 'marker-end': 'url(#arr)', class: 'fb' }));
  body.push(tag(T, '→ fallback', 10, 268, { size: 11.5, fill: C.rose, anchor: 'start' }));
  css.push(kf('fb', { 0: 'opacity:.2', 50: 'opacity:1', 100: 'opacity:.2' }), '.fb{animation:fb 3s ease-in-out infinite}');

  // ---------------- routes + particles
  const ingest = 'M86 56H118M214 56H250';
  body.push(route(ingest, { marker: true }));
  const ingestP = 'M86 56H250';
  body.push(particles(ingestP, { count: 3, dur: 3.6, colors: [C.lavender, C.pearl] , rad: 2.8 }));
  const retrieve = 'M298 106V164';
  body.push(route(retrieve, { marker: true }));
  body.push(particles(retrieve, { count: 2, dur: 2.2, colors: [C.blush], rad: 3 }));
  body.push(status(T, 'pgvector · HNSW', 298, 134, { anchor: 'middle', fill: C.ink, size: 12 }));
  const answer = `M${ox + ow} ${oy + 33}H404`;
  body.push(route(answer, { marker: true }));
  body.push(particles(answer, { count: 3, dur: 2.2, colors: [C.pearl, C.blush], rad: 3 }));
  const ask = `M404 ${oy + 12}H${ox + ow + 2}`;
  body.push(route(ask, { color: C.blush, opacity: 0.35, marker: true }));

  // ---------------- chat window
  const cx0 = 410, cy0 = 14, cw = 216, ch = 270;
  body.push(windowFrame(T, cx0, cy0, cw, ch, { title: 'chat' }));
  // user bubble
  body.push(h('rect', { x: cx0 + 64, y: cy0 + 34, width: 140, height: 30, rx: 12, fill: C.cosmic, stroke: C.blush, 'stroke-opacity': 0.6 }));
  body.push(T.text('How do teams find PMF?', { font: 'sans6', size: 11.5, x: cx0 + 134, y: cy0 + 53, anchor: 'middle', fill: C.pearl }));
  // assistant answer lines reveal
  const ans = h('g', { class: 'ansg' },
    h('rect', { x: cx0 + 12, y: cy0 + 76, width: 190, height: 96, rx: 12, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.5 }),
    [150, 138, 156, 112].map((w, i) => h('rect', { x: cx0 + 24, y: cy0 + 92 + i * 14, width: w, height: 6, rx: 3, fill: i === 3 ? C.lavender : C.mist, opacity: 0.85, class: 'ln', style: `animation-delay:${r(0.25 * i, 2)}s` })),
    status(T, 'ep · guest', cx0 + 22, cy0 + 158, { size: 11, cls: 'cite', fill: C.cosmic, stroke: C.blush, color: C.rose }),
    status(T, 'ep · guest', cx0 + 108, cy0 + 158, { size: 11, cls: 'cite', style: 'animation-delay:.3s', fill: C.cosmic, stroke: C.blush, color: C.rose }));
  body.push(ans);
  css.push(kf('ln', { 0: 'transform:scaleX(0)', 18: 'transform:scaleX(0)', 34: 'transform:scaleX(1)', 92: 'transform:scaleX(1)', 100: 'transform:scaleX(0)' }), '.ln{animation:ln 8s ease-out infinite;transform-box:fill-box;transform-origin:left}');
  css.push(kf('cite', { 0: 'opacity:0', 38: 'opacity:0', 44: 'opacity:1', 92: 'opacity:1', 100: 'opacity:0' }), '.cite{animation:cite 8s ease-out infinite}');
  // artifact card slides up
  const art = h('g', { class: 'art' },
    h('rect', { x: cx0 + 18, y: cy0 + 184, width: 182, height: 72, rx: 12, fill: C.cosmic, stroke: C.blush, 'stroke-opacity': 0.75 }),
    sheet(cx0 + 28, cy0 + 196, 30, 40, { lines: 3 }),
    T.text('artifact.html', { font: 'mono7', size: 12, x: cx0 + 68, y: cy0 + 214, fill: C.pearl }),
    T.text('sandboxed view', { font: 'mono5', size: 11, x: cx0 + 68, y: cy0 + 233, fill: C.mist }),
    h('path', { d: `M${cx0 + 184} ${cy0 + 218}l8 3v6q0 6 -8 9q-8 -3 -8 -9v-6z`, fill: C.blush, opacity: 0.9 }));
  body.push(art);
  css.push(kf('art', { 0: 'opacity:0;transform:translateY(14px)', 52: 'opacity:0;transform:translateY(14px)', 60: 'opacity:1;transform:translateY(0)', 92: 'opacity:1;transform:translateY(0)', 100: 'opacity:0;transform:translateY(14px)' }), '.art{animation:art 8s ease-out infinite}');
  // reduced motion: everything visible
  css.push('@media (prefers-reduced-motion:reduce){.ln{transform:none}.cite,.art{opacity:1}}');
  body.push(pulse(298, 61, 14, { color: C.blush }));
  return { css: css.join(''), body, alt };
}
