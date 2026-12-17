// Resume Screening OpenEnv (hackathon submission, SIMULATED environment):
// reset() samples one of 3 tasks (easy / medium / hard, tasks.py) -> observation {resume, job};
// the agent answers shortlist | reject via step(); grader.py: action == answer -> 1.0 else 0.0;
// env.py: reward +1 / -1, done = True. baseline.py is rule-based ("python" and "machine learning"
// in resume -> shortlist, else reject). No LLM is involved. Endpoints from server/app.py (FastAPI).
// Signature motion: a closed agent-environment orbit, one lap per task.
import { C, h, r, kf, mix } from '../../lib/svg.mjs';
import { sparkleD } from '../../lib/ornaments.mjs';
import { status, sheet, cycleCss } from '../viz.mjs';

export const alt = 'a simulated agent-environment loop: reset() hands the agent an observation containing a resume and a job description, the rule-based baseline agent answers shortlist or reject through step(), a deterministic grader scores the action 0.0 to 1.0 and the environment returns a reward of +1 or -1; the animation steps through the easy, medium and hard tasks in turn (reset samples one at random). Labelled as a simulated environment, not a hiring system.';

const LAP = 4; // seconds per task
// resume summaries and expected answers from tasks.py
const TASKS = [
  { name: 'easy', caption: 'Python + ML', action: 'shortlist' },
  { name: 'medium', caption: 'basic Python', action: 'reject' },
  { name: 'hard', caption: 'marketing · SEO', action: 'reject' },
];

function scale(x, y, c = C.lavender) {
  return h('g', { transform: `translate(${x} ${y})` },
    h('path', { d: 'M0 -11V9M-7 11H7', stroke: c, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    h('g', { class: 'tilt' },
      h('path', { d: 'M-12 -8H12', stroke: c, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
      h('path', { d: 'M-12 -8L-16 0H-8ZM12 -8L8 0H16Z', fill: 'none', stroke: c, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
      h('path', { d: 'M-16 0Q-12 4 -8 0M8 0Q12 4 16 0', fill: C.blush, stroke: C.blush, 'stroke-width': 1 })));
}

export default function viz({ T }) {
  const css = [];
  const body = [];
  const loop = LAP * TASKS.length;

  // ---------------- environment
  const ex = 8, ey = 10, ew = 254, eh = 226;
  body.push(h('rect', { x: ex, y: ey, width: ew, height: eh, rx: 16, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.7, 'stroke-width': 1.3 }));
  body.push(h('g', { transform: `translate(${ex + 22} ${ey + 22})` },
    h('path', { d: 'M0 -9L8 -4.5V4.5L0 9L-8 4.5V-4.5Z', fill: C.cosmic, stroke: C.lavender, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }),
    h('path', { d: 'M-8 -4.5L0 0L8 -4.5M0 0V9', stroke: C.lavender, 'stroke-width': 1.1, 'stroke-opacity': 0.8 })));
  body.push(T.text('ResumeEnv', { font: 'sans7', size: 15, x: ex + 38, y: ey + 27, fill: C.pearl }));
  const simW = T.measure('simulated', { font: 'mono5', size: 11 }) + 18;
  body.push(h('rect', { x: ex + ew - simW - 12, y: ey + 11, width: simW, height: 22, rx: 11, fill: 'none', stroke: C.rose, 'stroke-dasharray': '3 3' }));
  body.push(T.text('simulated', { font: 'mono5', size: 11, x: ex + ew - simW - 3, y: ey + 26, fill: C.rose }));

  // task selector
  body.push(T.text('TASK', { font: 'mono7', size: 11, x: ex + 16, y: ey + 58, fill: C.lavender, ls: 0.16 }));
  let tx = ex + 56;
  TASKS.forEach((t, i) => {
    body.push(status(T, t.name, tx, ey + 54, { size: 11.5, cls: `otk${i}`, fill: C.cosmic, stroke: C.blush, style: i ? 'opacity:.35' : undefined }));
    tx += T.measure(t.name, { font: 'mono5', size: 11.5 }) + 18 + 8;
  });
  css.push(cycleCss('otk', 3, loop, { on: 'opacity:1', off: 'opacity:.35' }));

  // observation: resume + job sheets
  body.push(T.text('OBSERVATION', { font: 'mono7', size: 11, x: ex + 16, y: ey + 90, fill: C.lavender, ls: 0.16 }));
  body.push(sheet(ex + 18, ey + 100, 40, 50, { lines: 4 }));
  body.push(h('circle', { cx: ex + 28, cy: ey + 110, r: 4.5, fill: C.lavender }));
  body.push(sheet(ex + 88, ey + 100, 40, 50, { lines: 4, fill: mix('pearl', 'blush', 0.35) }));
  body.push(T.text('resume', { font: 'mono5', size: 11.5, x: ex + 38, y: ey + 166, anchor: 'middle', fill: C.mist }));
  body.push(T.text('job', { font: 'mono5', size: 11.5, x: ex + 108, y: ey + 166, anchor: 'middle', fill: C.mist }));
  // compare glyph between sheets
  body.push(h('path', { d: `M${ex + 64} ${ey + 122}H${ex + 82}M${ex + 64} ${ey + 130}H${ex + 82}`, stroke: C.blush, 'stroke-width': 1.6, 'stroke-linecap': 'round', class: 'cmp' }));
  css.push(kf('cmp', { 0: 'opacity:.3', 50: 'opacity:1', 100: 'opacity:.3' }), '.cmp{animation:cmp 2s ease-in-out infinite}');
  // per-task caption
  TASKS.forEach((t, i) => body.push(T.text(t.caption, { font: 'sans6', size: 12.5, x: ex + 142, y: ey + 128, fill: C.rose, cls: `ocap${i}`, opacity: i ? 0 : 1 })));
  body.push(T.text('resume:', { font: 'mono5', size: 11, x: ex + 142, y: ey + 112, fill: C.mist }));
  css.push(cycleCss('ocap', 3, loop, { on: 'opacity:1', off: 'opacity:0' }));

  // grader
  const gy = ey + 180;
  body.push(h('rect', { x: ex + 12, y: gy, width: ew - 24, height: 36, rx: 10, fill: C.midnight, 'fill-opacity': 0.7, stroke: C.blush, 'stroke-opacity': 0.5 }));
  body.push(scale(ex + 34, gy + 19));
  body.push(T.text('grader', { font: 'sans7', size: 13, x: ex + 56, y: gy + 17, fill: C.pearl }));
  body.push(T.text('deterministic', { font: 'mono5', size: 11, x: ex + 56, y: gy + 30, fill: C.mist }));
  body.push(T.text('1.0 | 0.0', { font: 'mono7', size: 12.5, x: ex + ew - 22, y: gy + 23, anchor: 'end', fill: C.blush, cls: 'osc' }));
  css.push(kf('tilt', { 0: 'transform:rotate(0)', 70: 'transform:rotate(0)', 78: 'transform:rotate(-8deg)', 90: 'transform:rotate(0)', 100: 'transform:rotate(0)' }), `.tilt{animation:tilt ${LAP}s ease-in-out infinite}`);
  css.push(kf('osc', { 0: 'opacity:.45', 72: 'opacity:.45', 78: 'opacity:1', 96: 'opacity:1', 100: 'opacity:.45' }), `.osc{animation:osc ${LAP}s ease-out infinite}`);

  // ---------------- agent
  const ax = 400, ay = 10, aw = 232, ah = 140;
  body.push(h('rect', { x: ax, y: ay, width: aw, height: ah, rx: 16, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.7, 'stroke-width': 1.3 }));
  const ocx = ax + 42, ocy = ay + 74;
  body.push(h('circle', { cx: ocx, cy: ocy, r: 24, fill: C.cosmic, stroke: C.blush, 'stroke-opacity': 0.6 }));
  body.push(h('circle', { cx: ocx, cy: ocy, r: 9, fill: C.lavender, class: 'think' }));
  body.push(h('path', { d: sparkleD(ocx, ocy, 6), fill: C.pearl }));
  body.push(h('g', { class: 'orb', style: `transform-origin:${ocx}px ${ocy}px` },
    h('circle', { cx: ocx + 24, cy: ocy, r: 3, fill: C.blush }),
    h('circle', { cx: ocx - 24, cy: ocy, r: 2.2, fill: C.mist })));
  css.push(kf('orb', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }), '.orb{animation:orb 3.2s linear infinite}');
  css.push(kf('think', { 0: 'transform:scale(1)', 30: 'transform:scale(1)', 40: 'transform:scale(1.35)', 50: 'transform:scale(1)', 100: 'transform:scale(1)' }), `.think{animation:think ${LAP}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  body.push(T.text('Agent', { font: 'sans7', size: 15, x: ax + 16, y: ay + 27, fill: C.pearl }));
  body.push(T.text('baseline · rule-based', { font: 'mono5', size: 11, x: ax + 70, y: ay + 27, fill: C.mist }));
  const rule = [['if "python" +', C.pearl], ['"machine learning"', C.pearl], ['→ shortlist', C.rose], ['else → reject', C.mist]];
  rule.forEach(([ln, c], i) => body.push(T.text(ln, { font: 'mono5', size: 11.5, x: ax + 80, y: ay + 56 + i * 19, fill: c })));

  // ---------------- reward
  const ry = 162, rh = 74;
  body.push(h('rect', { x: ax, y: ry, width: aw, height: rh, rx: 16, fill: C.midnight, 'fill-opacity': 0.75, stroke: C.blush, 'stroke-opacity': 0.55, 'stroke-width': 1.2 }));
  body.push(T.text('REWARD', { font: 'mono7', size: 11, x: ax + 16, y: ry + 22, fill: C.blush, ls: 0.16 }));
  body.push(h('g', { class: 'orw' }, T.path('+1', { font: 'sans7', size: 32, x: ax + 16, y: ry + 60, fill: C.pearl })));
  body.push(T.text('done = True', { font: 'mono5', size: 11.5, x: ax + 82, y: ry + 22, fill: C.mist }));
  body.push(T.text('+1 correct', { font: 'mono5', size: 11.5, x: ax + 82, y: ry + 44, fill: C.rose }));
  body.push(T.text('−1 incorrect', { font: 'mono5', size: 11.5, x: ax + 82, y: ry + 62, fill: C.mist }));
  css.push(kf('orw', { 0: 'opacity:.3;transform:scale(.9)', 82: 'opacity:.3;transform:scale(.9)', 88: 'opacity:1;transform:scale(1.12)', 94: 'opacity:1;transform:scale(1)', 100: 'opacity:.3;transform:scale(.9)' }), `.orw{animation:orw ${LAP}s ease-out infinite;transform-box:fill-box;transform-origin:center}`);

  // ---------------- the loop (orbit arcs between environment and agent)
  const top = `M${ex + ew + 4} 70C300 20 362 20 ${ax - 4} 70`;
  const bot = `M${ax - 4} 124C362 174 300 174 ${ex + ew + 4} 124`;
  const rew = `M${ex + ew + 4} ${gy + 18}C300 ${gy + 18} 350 ${ry + 38} ${ax - 4} ${ry + 38}`;
  for (const [d, c] of [[top, C.lavender], [bot, C.blush], [rew, C.rose]]) {
    body.push(h('path', { d, stroke: c, 'stroke-opacity': 0.55, 'stroke-width': 1.4, 'stroke-dasharray': '4 5', 'marker-end': 'url(#arr)', 'stroke-linecap': 'round' }));
  }
  body.push(T.text('obs = reset()', { font: 'mono5', size: 11.5, x: 331, y: 26, anchor: 'middle', fill: C.mist }));
  body.push(T.text('{resume, job}', { font: 'mono5', size: 11, x: 331, y: 62, anchor: 'middle', fill: C.lavender }));
  body.push(T.text('step(action)', { font: 'mono5', size: 11.5, x: 331, y: 186, anchor: 'middle', fill: C.mist }));
  body.push(T.text('shortlist | reject', { font: 'mono5', size: 11, x: 331, y: 140, anchor: 'middle', fill: C.rose, cls: 'rm-show' }));

  // travelling observation: a pair of tiny sheets
  // tokens stop short of the arc's end (stop) so they never park on a panel border
  const motion = (d, start, end, content, stop = 0.8) => h('g', { class: 'rm-hide' }, content,
    h('animateMotion', { dur: `${LAP}s`, repeatCount: 'indefinite', path: d, keyPoints: `0;0;${stop};${stop}`, keyTimes: `0;${start};${end};1`, calcMode: 'linear' }));
  body.push(h('g', { class: 'vobs' }, motion(top, 0.02, 0.3, h('g', {},
    h('circle', { r: 15, fill: C.lavender, opacity: 0.16 }),
    h('rect', { x: -10, y: -8, width: 9, height: 12, rx: 1.5, fill: C.pearl }),
    h('rect', { x: 1, y: -6, width: 9, height: 12, rx: 1.5, fill: C.rose })))));
  css.push(kf('vobs', { 0: 'opacity:0', 2: 'opacity:1', 30: 'opacity:1', 33: 'opacity:0', 100: 'opacity:0' }), `.vobs{animation:vobs ${LAP}s linear infinite}`);
  // travelling action chip (variant depends on the task)
  const chip = (txt) => {
    const w = T.measure(txt, { font: 'mono7', size: 11.5 }) + 18;
    return h('g', {}, h('rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 11, fill: C.cosmic, stroke: C.blush }), T.text(txt, { font: 'mono7', size: 11.5, x: 0, y: 4, anchor: 'middle', fill: C.pearl }));
  };
  body.push(h('g', { class: 'vact' },
    h('g', { class: 'oac0' }, motion(bot, 0.5, 0.74, chip('shortlist'), 0.6)),
    h('g', { class: 'oac1', style: 'opacity:0' }, motion(bot, 0.5, 0.74, chip('reject'), 0.6))));
  css.push(kf('vact', { 0: 'opacity:0', 49: 'opacity:0', 51: 'opacity:1', 74: 'opacity:1', 77: 'opacity:0', 100: 'opacity:0' }), `.vact{animation:vact ${LAP}s linear infinite}`);
  css.push(kf('oac0', { 0: 'opacity:1', 33.32: 'opacity:1', 33.33: 'opacity:0', 100: 'opacity:0' }), kf('oac1', { 0: 'opacity:0', 33.32: 'opacity:0', 33.33: 'opacity:1', 100: 'opacity:1' }));
  css.push(`.oac0{animation:oac0 ${loop}s step-end infinite}.oac1{animation:oac1 ${loop}s step-end infinite}`);
  // reward token
  body.push(h('g', { class: 'vrew' }, motion(rew, 0.76, 0.88, h('g', {}, h('circle', { r: 12, fill: C.blush, opacity: 0.2 }), h('path', { d: sparkleD(0, 0, 7), fill: C.pearl })), 0.88)));
  css.push(kf('vrew', { 0: 'opacity:0', 75: 'opacity:0', 77: 'opacity:1', 88: 'opacity:1', 91: 'opacity:0', 100: 'opacity:0' }), `.vrew{animation:vrew ${LAP}s linear infinite}`);

  // ---------------- API strip
  body.push(T.text('FASTAPI', { font: 'mono7', size: 11, x: 8, y: 266, fill: C.lavender, ls: 0.16 }));
  body.push(T.text('simulated environment · not a hiring system', { font: 'mono5', size: 11, x: 632, y: 266, anchor: 'end', fill: C.rose }));
  let px = 8;
  for (const a of ['POST /reset', 'POST /step', 'POST /grader', 'GET /tasks', 'GET /baseline']) {
    body.push(status(T, a, px, 287, { size: 11, fill: C.ink, stroke: C.lavender, color: C.mist }));
    px += T.measure(a, { font: 'mono5', size: 11 }) + 18 + 9;
  }

  return { css: css.join(''), body, alt };
}
