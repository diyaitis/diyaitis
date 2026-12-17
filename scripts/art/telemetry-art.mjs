// Renders the generated (daily) telemetry artwork from data/telemetry.json. Pure functions of
// (data, today): no network, no clock, so the same input always produces byte-identical SVGs.
import { C, h, r, doc, kf, mix } from '../lib/svg.mjs';
import { createTypesetter } from '../lib/type.mjs';
import { cardFrame, starfield, TWINKLE_CSS, sparkleD } from '../lib/ornaments.mjs';
import { lumi } from '../lib/lumi.mjs';
import { portrait } from './mascots.mjs';
import { calendarStats, mascotState } from '../lib/telemetry.mjs';

const SPOUT = [952, 240], SPROUT = [940, 286];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const fmtDate = (d) => (d ? `${MONTHS[Number(d.slice(5, 7)) - 1]} ${Number(d.slice(8, 10))}, ${d.slice(0, 4)}` : 'unknown');
const fmtNum = (n) => Number(n).toLocaleString('en-US');
const LANG_COLORS = [C.lavender, C.blush, C.pearl, mix('lavender', 'cosmic', 0.45), C.rose, mix('blush', 'cosmic', 0.45), C.dusk];

const staleNote = (sec, today) => (sec && sec.asOf && sec.asOf !== today ? ` (last refreshed ${fmtDate(sec.asOf)})` : '');

// ------------------------------------------------------------------ observatory
export function renderObservatory(data, today) {
  const T = createTypesetter('o');
  const W = 1200, H = 528;
  const F = cardFrame({ id: 'ob', w: W, h: H, glow: [0.85, 0.1], glow2: [0.1, 0.95] });
  const prof = data.sections?.profile ?? null;
  const cal = data.sections?.calendar ?? null;
  const langs = data.sections?.languages ?? null;
  const st = cal ? calendarStats(cal.days, cal.asOf) : null;
  const css = [TWINKLE_CSS,
    kf('dial', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' }),
    kf('shim', { 0: 'transform:translateX(-140px)', 100: 'transform:translateX(760px)' }),
    '.shim{animation:shim 6s ease-in-out infinite}',
    kf('pil', { 0: 'opacity:.55', 50: 'opacity:1', 100: 'opacity:.55' }),
    '.pil{animation:pil 3.6s ease-in-out infinite}',
  ];
  const defs = [F.defs,
    h('linearGradient', { id: 'num', x1: 0, y1: 0, x2: 1, y2: 0 }, h('stop', { offset: 0, 'stop-color': C.lavender }), h('stop', { offset: 0.6, 'stop-color': C.pearl }), h('stop', { offset: 1, 'stop-color': C.blush })),
    h('linearGradient', { id: 'shg', x1: 0, y1: 0, x2: 1, y2: 0 }, h('stop', { offset: 0, 'stop-color': C.pearl, 'stop-opacity': 0 }), h('stop', { offset: 0.5, 'stop-color': C.pearl, 'stop-opacity': 0.55 }), h('stop', { offset: 1, 'stop-color': C.pearl, 'stop-opacity': 0 })),
    h('linearGradient', { id: 'pg', x1: 0, y1: 1, x2: 0, y2: 0 }, h('stop', { offset: 0, 'stop-color': C.lavender, 'stop-opacity': 0.35 }), h('stop', { offset: 1, 'stop-color': C.blush })),
  ];
  const body = [h('g', { 'clip-path': F.clip }, starfield({ x: 20, y: 16, w: W - 40, h: 40, count: 22, sparkles: 3, seed: 61, maxR: 1.3, avoid: [[40, 30, 1120, 40]] }))];
  body.push(T.text('PUBLIC GITHUB TELEMETRY', { font: 'mono7', size: 14, x: 60, y: 58, fill: C.lavender, ls: 0.2 }));
  body.push(T.text(`data as of ${fmtDate(today)} (UTC)`, { font: 'mono5', size: 13.5, x: W - 60, y: 58, anchor: 'end', fill: C.mist }));

  const tiles = [
    { v: prof?.publicRepos, label: 'public repositories', sub: `on github.com/${data.user}${staleNote(prof, today) ? ' · cached' : ''}`, icon: 'repo' },
    { v: st?.total, label: 'public contributions', sub: 'last 12 months', icon: 'spark' },
    { v: st?.activeDays, label: 'active days', sub: 'last 12 months', icon: 'sun' },
    { v: st?.longest, label: 'longest streak (days)', sub: st ? `current streak: ${st.current}` : 'unavailable', icon: 'flame' },
  ];
  const tw = 255, gap = 15, ty = 84, th = 148;
  tiles.forEach((t, i) => {
    const x = 60 + i * (tw + gap);
    body.push(h('rect', { x, y: ty, width: tw, height: th, rx: 18, fill: C.ink, stroke: C.lavender, 'stroke-opacity': 0.35 }));
    const icx = x + tw - 40, icy = ty + 38;
    body.push(h('g', { style: `animation:dial ${18 + i * 4}s linear infinite${i % 2 ? ' reverse' : ''};transform-origin:${icx}px ${icy}px` },
      h('circle', { cx: icx, cy: icy, r: 20, stroke: C.lavender, 'stroke-opacity': 0.45, 'stroke-dasharray': '2 5' }),
      h('circle', { cx: icx + 20, cy: icy, r: 2.6, fill: C.blush })));
    body.push(icon(t.icon, icx, icy));
    const val = Number.isFinite(t.v) ? fmtNum(t.v) : '—';
    body.push(T.path(val, { font: 'sans7', size: 46, x: x + 24, y: ty + 76, fill: 'url(#num)' }));
    body.push(T.text(t.label, { font: 'sans6', size: 17, x: x + 24, y: ty + 108, fill: C.pearl }));
    body.push(T.text(t.sub, { font: 'mono5', size: 13, x: x + 24, y: ty + 130, fill: C.mist }));
  });

  // languages
  const ly = 268;
  body.push(T.text('LANGUAGES IN OWNED PUBLIC CODE', { font: 'mono7', size: 13.5, x: 60, y: ly, fill: C.lavender, ls: 0.16 }));
  const bx = 60, bw = 600, by = ly + 20;
  if (langs && langs.languages?.length) {
    const total = langs.languages.reduce((s, l) => s + l.bytes, 0);
    const top = langs.languages.slice(0, 6);
    const rest = total - top.reduce((s, l) => s + l.bytes, 0);
    const segs = [...top.map((l, i) => ({ ...l, color: LANG_COLORS[i] })), ...(rest > 0 ? [{ name: 'Other', bytes: rest, color: LANG_COLORS[6] }] : [])];
    defs.push(h('clipPath', { id: 'lbar' }, h('rect', { x: bx, y: by, width: bw, height: 16, rx: 8 })));
    let cx = bx;
    const bar = [];
    segs.forEach((s) => { const w = (s.bytes / total) * bw; bar.push(h('rect', { x: r(cx, 2), y: by, width: r(w + 0.6, 2), height: 16, fill: s.color })); cx += w; });
    body.push(h('g', { 'clip-path': 'url(#lbar)' }, bar, h('rect', { class: 'shim rm-hide', x: bx, y: by, width: 120, height: 16, fill: 'url(#shg)' })));
    segs.forEach((s, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const x = bx + col * 205, y = by + 50 + row * 30;
      const pct = (s.bytes / total) * 100;
      body.push(h('circle', { cx: x + 6, cy: y - 5, r: 6, fill: s.color }));
      body.push(T.text(s.name, { font: 'sans6', size: 16, x: x + 20, y, fill: C.pearl }));
      body.push(T.text(`${pct < 0.1 ? '<0.1' : pct.toFixed(1)}%`, { font: 'mono5', size: 14, x: x + 20 + T.measure(s.name, { font: 'sans6', size: 16 }) + 8, y, fill: C.mist }));
    });
    body.push(T.text(`Share of source-file bytes across ${langs.repoCount} owned public repositories${staleNote(langs, today)}.`, { font: 'sans5', size: 13.5, x: bx, y: by + 136, fill: C.mist }));
    body.push(T.text('Excludes vendored, generated, lock, markup and style files.', { font: 'sans5', size: 13.5, x: bx, y: by + 156, fill: C.mist, opacity: 0.85 }));
  } else {
    body.push(h('rect', { x: bx, y: by, width: bw, height: 16, rx: 8, fill: C.dusk, opacity: 0.5 }));
    body.push(T.text('Language data is unavailable right now; it refreshes on the next daily run.', { font: 'sans5', size: 15, x: bx, y: by + 52, fill: C.mist }));
  }

  // weekday rhythm
  const rx0 = 720;
  body.push(T.text('WEEKLY RHYTHM · PUBLIC CONTRIBUTIONS', { font: 'mono7', size: 13.5, x: rx0, y: ly, fill: C.lavender, ls: 0.16 }));
  if (st) {
    const max = Math.max(1, ...st.weekday);
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    st.weekday.forEach((v, i) => {
      const x = rx0 + 10 + i * 58, base = by + 112;
      const hh = 8 + (v / max) * 92;
      body.push(h('rect', { x, y: r(base - hh), width: 30, height: r(hh), rx: 8, fill: 'url(#pg)', class: 'pil', style: `animation-delay:${r(i * 0.35, 2)}s` }));
      body.push(h('path', { d: sparkleD(x + 15, base - hh - 10, v === max ? 7 : 4.5), fill: v === max ? C.pearl : C.mist, opacity: v === max ? 1 : 0.6 }));
      body.push(T.text(names[i], { font: 'mono5', size: 13, x: x + 15, y: base + 22, anchor: 'middle', fill: C.mist }));
    });
    const bm = st.busiestMonth;
    body.push(T.text(bm ? `Busiest month: ${MONTHS_LONG[Number(bm.month.slice(5, 7)) - 1]} ${bm.month.slice(0, 4)} · ${fmtNum(bm.count)} contributions` : 'No public contributions in this window yet.', { font: 'sans5', size: 13.5, x: rx0, y: by + 156, fill: C.mist }));
  } else {
    body.push(T.text('Contribution calendar unavailable right now.', { font: 'sans5', size: 15, x: rx0, y: by + 52, fill: C.mist }));
  }

  // scope
  body.push(h('path', { d: `M60 ${H - 50}H${W - 60}`, stroke: C.lavender, 'stroke-opacity': 0.2 }));
  const window = st ? `${fmtDate(st.from)} – ${fmtDate(st.to)}` : 'last 12 months';
  body.push(T.text(`Public data only: GitHub REST API and the public contribution calendar for @${data.user}, ${window}${staleNote(cal, today)}. Private work is not shown.`, { font: 'sans5', size: 13.5, x: 60, y: H - 26, fill: C.mist }));

  defs.push(T.defs());
  const staleParts = [['profile', prof], ['languages', langs], ['calendar', cal]].filter(([, sec]) => staleNote(sec, today)).map(([n, sec]) => `${n}${staleNote(sec, today)}`);
  const desc = `Public GitHub telemetry for @${data.user} as of ${fmtDate(today)}. ${staleParts.length ? `Cached sections: ${staleParts.join(', ')}. ` : ''}` +
    tiles.map((t) => `${t.label}: ${Number.isFinite(t.v) ? t.v : 'unavailable'}`).join('; ') + '. ' +
    (langs?.languages?.length ? `Languages by source bytes: ${langs.languages.slice(0, 6).map((l) => l.name).join(', ')}. ` : '') +
    (st ? `Contributions by weekday Monday to Sunday: ${st.weekday.join(', ')}. ` : '') + 'Private work is not shown.';
  return doc({ w: W, h: H, title: 'The Observatory: public GitHub telemetry', desc, css: css.join(''), defs, body: [F.back, body, F.front] });
}

function icon(kind, x, y) {
  switch (kind) {
    case 'repo': return h('g', {}, h('path', { d: `M${x - 7} ${y - 9}h11l4 4v14h-15z`, stroke: C.pearl, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }), h('path', { d: `M${x - 3} ${y - 1}h7M${x - 3} ${y + 3}h5`, stroke: C.blush, 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
    case 'spark': return h('path', { d: sparkleD(x, y, 10, 0.24), fill: C.pearl });
    case 'sun': return h('g', {}, h('circle', { cx: x, cy: y, r: 5, fill: C.blush }), [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return h('path', { d: `M${r(x + c * 8)} ${r(y + s * 8)}L${r(x + c * 11)} ${r(y + s * 11)}`, stroke: C.pearl, 'stroke-width': 1.6, 'stroke-linecap': 'round' }); }));
    default: return h('path', { d: `M${x} ${y - 11}q8 7 6 14q-2 6 -6 7q-4 -1 -6 -7q-1 -5 3 -8q0 4 3 5q1 -5 0 -11z`, fill: C.blush });
  }
}

// ------------------------------------------------------------------ garden
export function renderGarden(data, today) {
  const T = createTypesetter('g');
  const W = 1200, H = 336;
  const F = cardFrame({ id: 'gd', w: W, h: H, glow: [0.85, 0.85], glow2: [0.1, 0.1] });
  const cal = data.sections?.calendar ?? null;
  const css = [TWINKLE_CSS,
    kf('wave', { 0: 'opacity:1', 6: 'opacity:1;filter:none', 10: 'opacity:.55', 16: 'opacity:1', 100: 'opacity:1' }),
    '.wv{animation:wave 12s ease-in-out infinite}',
    kf('drop', { 0: 'transform:translate(0,0);opacity:0', 10: 'opacity:1', 80: 'transform:translate(-8px,46px);opacity:.9', 100: 'transform:translate(-9px,52px);opacity:0' }),
    '.drop{animation:drop 1.6s ease-in infinite}',
    kf('bloom', { 0: 'transform:scale(1)', 50: 'transform:scale(1.18)', 100: 'transform:scale(1)' }),
    '.bl{animation:bloom 3.2s ease-in-out infinite;transform-origin:0px 0px}',
  ];
  const L = lumi({ id: 'lw', x: 1042, y: 300, scale: 0.6, state: 'garden', seed: 9, flip: true });
  css.push(L.css);
  const petals = (rad, fill, core, coreR) => h('g', {}, [0, 72, 144, 216, 288].map((a) => h('ellipse', { cx: 0, cy: -rad * 0.55, rx: rad * 0.42, ry: rad * 0.58, fill, transform: `rotate(${a})` })), h('circle', { r: coreR, fill: core }));
  const defs = [F.defs, L.defs,
    h('g', { id: 'l0' }, h('circle', { r: 2, fill: C.dusk })),
    h('g', { id: 'l1' }, h('path', { d: 'M0 2.5V-1M0 -1q-4 -1 -4.4 -4.2q3.6 .2 4.4 4.2zM0 -1q4 -1 4.4 -4.2q-3.6 .2 -4.4 4.2z', fill: mix('lavender', 'cosmic', 0.35), stroke: mix('lavender', 'cosmic', 0.35), 'stroke-width': 0.8 })),
    h('g', { id: 'l2' }, h('circle', { r: 3.6, fill: C.lavender }), h('circle', { cx: -1, cy: -1, r: 1.2, fill: C.pearl, opacity: 0.7 })),
    h('g', { id: 'l3' }, petals(9.5, C.blush, C.pearl, 1.7)),
    h('g', { id: 'l4' }, h('circle', { r: 9, fill: C.blush, opacity: 0.25 }), petals(12, C.pearl, C.blush, 2.1)),
    h('linearGradient', { id: 'soil', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, 'stop-color': C.cosmic, 'stop-opacity': 0.9 }), h('stop', { offset: 1, 'stop-color': C.midnight, 'stop-opacity': 0 })),
  ];
  const body = [h('g', { 'clip-path': F.clip }, starfield({ x: 20, y: 14, w: W - 40, h: 50, count: 26, sparkles: 4, seed: 71, maxR: 1.3, avoid: [[40, 30, 1120, 40]] }))];
  body.push(T.text('STARLIGHT GARDEN · ONE FLOWER PER DAY', { font: 'mono7', size: 14, x: 60, y: 52, fill: C.lavender, ls: 0.2 }));

  const pitch = 15.6, x0 = 104, y0 = 98;
  if (cal && cal.days?.length) {
    const days = cal.days.filter((d) => d[0] <= cal.asOf);
    const firstDow = new Date(`${days[0][0]}T00:00:00Z`).getUTCDay();
    const cols = new Map();
    let lastMonth = -1, lastLabelX = -99;
    days.forEach(([date, , level], i) => {
      const k = i + firstDow;
      const col = Math.floor(k / 7), row = k % 7;
      if (!cols.has(col)) cols.set(col, []);
      const lv = Math.max(0, Math.min(4, level | 0));
      const cx = r(x0 + col * pitch, 2), cy = r(y0 + row * pitch, 2);
      cols.get(col).push(lv >= 3
        ? h('g', { transform: `translate(${cx} ${cy})` }, h('use', { href: `#l${lv}`, class: 'bl', style: `animation-delay:${r(-(i % 7) * 0.4, 2)}s` }))
        : h('use', { href: `#l${lv}`, x: cx, y: cy }));
      const m = Number(date.slice(5, 7));
      if (m !== lastMonth && row <= 1 && Number(date.slice(8, 10)) <= 7) {
        const lx = x0 + col * pitch - 4;
        if (lx - lastLabelX > 40) { body.push(T.text(MONTHS[m - 1], { font: 'mono5', size: 13, x: lx, y: y0 - 20, fill: C.mist })); lastLabelX = lx; }
        lastMonth = m;
      }
    });
    const ncol = cols.size;
    [...cols.entries()].forEach(([col, cells]) => body.push(h('g', { class: 'wv', style: `animation-delay:${r((col / ncol) * 3, 2)}s` }, cells)));
    [['Mon', 1], ['Wed', 3], ['Fri', 5]].forEach(([n, row]) => body.push(T.text(n, { font: 'mono5', size: 12.5, x: x0 - 16, y: y0 + row * pitch + 4.5, anchor: 'end', fill: C.mist })));
    // soil bed
    const gx1 = x0 + (ncol - 1) * pitch + 14;
    body.push(h('path', { d: `M${x0 - 12} ${y0 + 7 * pitch}Q${(x0 + gx1) / 2} ${y0 + 7 * pitch + 10} ${gx1} ${y0 + 7 * pitch}V${y0 + 7 * pitch + 20}H${x0 - 12}Z`, fill: 'url(#soil)' }));
    // legend
    const lgY = H - 74;
    body.push(T.text('fewer', { font: 'mono5', size: 13, x: 60, y: lgY + 4.5, fill: C.mist }));
    ['seed', 'sprout', 'bud', 'flower', 'bloom'].forEach((n, i) => {
      const x = 134 + i * 90;
      body.push(h('use', { href: `#l${i}`, x, y: lgY }), T.text(n, { font: 'mono5', size: 12.5, x: x + 15, y: lgY + 4.5, fill: C.mist }));
    });
    body.push(T.text('more', { font: 'mono5', size: 13, x: 134 + 5 * 90 - 4, y: lgY + 4.5, fill: C.mist }));
    const st = calendarStats(cal.days, cal.asOf);
    body.push(T.text(`${fmtNum(st.total)} public contributions on ${fmtNum(st.activeDays)} days, ${fmtDate(st.from)} – ${fmtDate(st.to)}${staleNote(cal, today)}.`, { font: 'sans6', size: 15, x: 60, y: H - 40, fill: C.pearl }));
    body.push(T.text("Source: GitHub's public contribution calendar. Private work is not shown.", { font: 'sans5', size: 13.5, x: 60, y: H - 20, fill: C.mist }));
  } else {
    body.push(T.text('The garden is resting: the public contribution calendar could not be read on the last run.', { font: 'sans5', size: 16, x: 60, y: 160, fill: C.mist }));
  }
  // Lumi watering a fresh bloom
  body.push(h('ellipse', { cx: 1040, cy: 302, rx: 110, ry: 10, fill: C.cosmic, opacity: 0.8 }));
  body.push(L.svg);
  body.push(h('g', { transform: `translate(${SPROUT[0]} ${SPROUT[1]})` }, h('use', { href: '#l3', class: 'bl' })));
  body.push(h('path', { d: `M${SPROUT[0]} ${SPROUT[1] + 2}V${SPROUT[1] + 14}`, stroke: mix('lavender', 'cosmic', 0.35), 'stroke-width': 1.6 }));
  [0, 0.55, 1.1].forEach((dl, i) => body.push(h('path', { class: 'drop rm-hide', style: `animation-delay:${dl}s`, d: `M${SPOUT[0] + i * 3} ${SPOUT[1]}q-2.4 3.4 0 5.4q2.4 -2 0 -5.4z`, fill: C.lavender })));
  defs.push(T.defs());
  const st = cal ? calendarStats(cal.days, cal.asOf) : null;
  const desc = st
    ? `Contribution garden for @${data.user}: ${st.total} public contributions over ${st.activeDays} active days between ${fmtDate(st.from)} and ${fmtDate(st.to)}${staleNote(cal, today)}, one flower per day, bigger blooms for busier days. Lumi waters the newest week.`
    : 'Contribution garden placeholder: the public calendar was unavailable on the last run.';
  return doc({ w: W, h: H, title: 'The Starlight Garden', desc, css: css.join(''), defs, body: [F.back, body, F.front] });
}

// ------------------------------------------------------------------ mascot status
const STATUS_COPY = {
  coding: 'Lumi is coding', inspect: 'Lumi is reviewing a pull request', celebrate: 'Lumi is celebrating something new',
  reading: 'Lumi is reading through issues', stargaze: 'Lumi is stargazing between commits', reach: 'Lumi is chasing a new idea',
  hello: 'Lumi says hello', sleeping: 'Lumi is napping on the moon',
};
const TYPE_COPY = { DiscussionEvent: 'Lumi is catching up on discussions', DiscussionCommentEvent: 'Lumi is catching up on discussions', WatchEvent: 'Lumi is stargazing at new repositories' };
// [phrase for the owner's own repo, generic phrase for activity elsewhere]
const EVENT_COPY = {
  PushEvent: ['pushed to', 'pushed code'], PullRequestEvent: ['worked on a pull request in', 'worked on a pull request'],
  PullRequestReviewEvent: ['reviewed a pull request in', 'reviewed a pull request'], PullRequestReviewCommentEvent: ['commented on a pull request in', 'commented on a pull request'],
  ReleaseEvent: ['published a release of', 'published a release'], CreateEvent: ['created', 'created a repository or branch'],
  IssuesEvent: ['worked on an issue in', 'worked on an issue'], IssueCommentEvent: ['commented on an issue in', 'commented on an issue'],
  DiscussionEvent: ['started a discussion in', 'took part in a GitHub discussion'], DiscussionCommentEvent: ['commented on a discussion in', 'took part in a GitHub discussion'],
  WatchEvent: ['starred', 'starred a repository'], ForkEvent: ['forked', 'forked a repository'], PublicEvent: ['open-sourced', 'open-sourced a repository'], DeleteEvent: ['deleted a branch in', 'deleted a branch'],
};
export const describeEvent = (e) => {
  const [mine, generic] = EVENT_COPY[e.type] ?? ['had public activity in', 'had public activity'];
  return e.own && e.repo ? `${mine} ${e.repo.split('/').pop()}` : generic;
};

export function renderMascotStatus(data, today) {
  const T = createTypesetter('m');
  const W = 1200, H = 240;
  const F = cardFrame({ id: 'ms', w: W, h: H, glow: [0.12, 0.5], glow2: [0.9, 0.2] });
  const events = data.sections?.events ?? null;
  const cal = data.sections?.calendar ?? null;
  const ms = mascotState(events?.latest ?? [], today);
  const P = portrait(ms.state, { id: 'ls', seed: 2 });
  const css = [TWINKLE_CSS, P.css];
  const defs = [F.defs, P.defs, h('radialGradient', { id: 'mbg' }, h('stop', { offset: 0, 'stop-color': C.cosmic }), h('stop', { offset: 1, 'stop-color': C.midnight }))];
  const body = [h('g', { 'clip-path': F.clip }, starfield({ x: 220, y: 16, w: W - 240, h: H - 32, count: 40, sparkles: 5, seed: 81, maxR: 1.4, avoid: [[260, 40, 900, 170]] }))];
  body.push(h('circle', { cx: 130, cy: 120, r: 96, fill: 'url(#mbg)', stroke: C.lavender, 'stroke-opacity': 0.45 }));
  defs.push(h('clipPath', { id: 'medal' }, h('circle', { cx: 130, cy: 120, r: 95 })));
  body.push(h('g', { 'clip-path': 'url(#medal)' }, h('g', { transform: `translate(${r(130 - 160 * 0.62)} ${r(120 - 172 * 0.62)}) scale(0.62)` }, P.body)));
  const tx = 270;
  const title = (ms.reason === 'recent' && TYPE_COPY[ms.latest?.type]) || STATUS_COPY[ms.state] || STATUS_COPY.hello;
  body.push(T.text('LUMI STATUS · DRIVEN BY PUBLIC ACTIVITY', { font: 'mono7', size: 13.5, x: tx, y: 66, fill: C.lavender, ls: 0.18 }));
  body.push(T.path(title, { font: 'serif6', size: 40, x: tx, y: 114, fill: C.pearl }));
  const line = ms.latest
    ? `Latest public activity: ${describeEvent(ms.latest)} on ${fmtDate(ms.latest.createdAt)}.`
    : 'No activity in the recent public event feed.';
  body.push(T.text(line, { font: 'sans5', size: 16, x: tx, y: 148, fill: C.mist }));
  body.push(T.text(`A playful visualization of public GitHub activity, refreshed daily · as of ${fmtDate(today)}${staleNote(events, today)}.`, { font: 'sans5', size: 13.5, x: tx, y: 176, fill: C.mist, opacity: 0.85 }));
  // recent active days from the public calendar (counts only, no third-party names)
  const lx = 930;
  body.push(T.text('RECENT ACTIVE DAYS', { font: 'mono7', size: 12.5, x: lx, y: 66, fill: C.lavender, ls: 0.16 }));
  const active = (cal?.days ?? []).filter((d) => d[1] > 0 && d[0] <= (cal?.asOf ?? today)).slice(-3).reverse();
  if (active.length) active.forEach(([d, n], i) => {
    const y = 98 + i * 40;
    body.push(h('path', { d: sparkleD(lx + 5, y - 5, 5), fill: i === 0 ? C.blush : C.mist }));
    body.push(T.text(fmtDate(d), { font: 'mono5', size: 13.5, x: lx + 18, y, fill: C.pearl }));
    body.push(T.text(`${n} public contribution${n === 1 ? '' : 's'}`, { font: 'mono5', size: 12.5, x: lx + 18, y: y + 17, fill: C.mist }));
  });
  else body.push(T.text('none in the last year', { font: 'mono5', size: 13, x: lx, y: 98, fill: C.mist }));
  defs.push(T.defs());
  const desc = `${title}. ${line} Mapping: a push in the last two days means coding, a pull request means reviewing, a release or new repository means celebrating, issues or discussions mean reading, a quieter week means stargazing and more than two quiet weeks means napping. Recent active days: ${active.map(([d, n]) => `${fmtDate(d)} (${n})`).join(', ') || 'none'}.`;
  return { svg: doc({ w: W, h: H, title: 'Lumi status', desc, css: css.join(''), defs, body: [F.back, body, F.front] }), state: ms };
}
