// Pixel-art celestial coding studio (fictional scene). Drawn on a 240 x 84 pixel grid, scaled x5,
// exported as one <path> per colour with horizontal runs merged, so the whole room stays light.
// Pixel animation is done the pixel-art way: alternate frames toggled with steps().
import { C, h, r, doc, kf, writeAtomic, mix, rng } from '../lib/svg.mjs';

const S = 5; // pixel size
const GW = 240, GH = 84;

class Layer {
  constructor() { this.px = new Map(); }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < GW && y < GH && c) this.px.set(`${x},${y}`, c); return this; }
  rect(x, y, w, hh, c) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
  hline(x, y, w, c) { return this.rect(x, y, w, 1, c); }
  vline(x, y, hh, c) { return this.rect(x, y, 1, hh, c); }
  disc(cx, cy, rad, c) { for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad + rad * 0.6) this.set(cx + i, cy + j, c); return this; }
  sprite(x, y, rows, legend) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (legend[ch]) this.set(x + i, y + j, legend[ch]); })); return this; }
  toSvg(a = {}) {
    const byColor = new Map();
    for (const [k, c] of this.px) { const [x, y] = k.split(',').map(Number); if (!byColor.has(c)) byColor.set(c, []); byColor.get(c).push([x, y]); }
    const paths = [];
    for (const [c, pts] of byColor) {
      const rows = new Map();
      pts.forEach(([x, y]) => { if (!rows.has(y)) rows.set(y, []); rows.get(y).push(x); });
      let d = '';
      for (const [y, xs] of [...rows].sort((p, q) => p[0] - q[0])) {
        xs.sort((p, q) => p - q);
        let s0 = xs[0], prev = xs[0];
        const flush = (st, en) => { d += `M${st * S} ${y * S}h${(en - st + 1) * S}v${S}h${-(en - st + 1) * S}z`; };
        for (let i = 1; i < xs.length; i++) { if (xs[i] !== prev + 1) { flush(s0, prev); s0 = xs[i]; } prev = xs[i]; }
        flush(s0, prev);
      }
      paths.push(h('path', { d, fill: c }));
    }
    return h('g', a, paths);
  }
}

// colour ramp (all interpolations of the palette)
const K = {
  wall: mix('midnight', 'cosmic', 0.62), wall2: mix('midnight', 'cosmic', 0.75), wallDot: mix('cosmic', 'lavender', 0.3),
  floor: mix('midnight', 'cosmic', 0.4), floorLine: mix('midnight', 'cosmic', 0.15),
  wood: mix('cosmic', 'lavender', 0.32), woodHi: mix('cosmic', 'lavender', 0.5), woodLo: mix('cosmic', 'midnight', 0.3),
  sky0: C.midnight, sky1: mix('midnight', 'cosmic', 0.5), sky2: mix('cosmic', 'lavender', 0.2),
  frame: mix('lavender', 'cosmic', 0.25), frameHi: mix('lavender', 'pearl', 0.3),
  cur: mix('blush', 'cosmic', 0.25), curHi: mix('blush', 'pearl', 0.2), curLo: mix('blush', 'cosmic', 0.5),
  screen: mix('midnight', 'cosmic', 0.2), bezel: mix('cosmic', 'midnight', 0.4), bezelHi: mix('cosmic', 'lavender', 0.4),
  rug: mix('cosmic', 'blush', 0.3), rugHi: mix('cosmic', 'blush', 0.45),
  leaf: mix('lavender', 'cosmic', 0.45), leafHi: mix('lavender', 'cosmic', 0.2), pot: mix('blush', 'cosmic', 0.4),
  outline: mix('midnight', 'cosmic', 0.1),
};

const LUMI_LEGEND = { O: K.outline, L: C.lavender, D: mix('lavender', 'cosmic', 0.3), P: C.pearl, B: C.blush, E: C.midnight, W: C.pearl, K: C.blush, S: C.pearl };
const LUMI = [
  '....OO........OO......',
  '...OLBO......OBLO.....',
  '...OLBLO....OLBLO.....',
  '...OLLLLOOOOLLLLO.....',
  '..OLLLLLLPLLLLLLLO....',
  '..OLLLLLPLLLLLLLLO....',
  '..OLLEELLLLLLEELLO....',
  '..OLLEWLLLLLLEWLLO....',
  '..OLBLLLLBBLLLLBLO....',
  '...OLLLLLOOLLLLLO.....',
  '....OOLLLLLLLLOO......',
  '.....OKKKPKKKKO.......',
  '....OLLLPPPPLLLO......',
  '...OLLLPPPPPPLLLO.....',
  '...ODLLPPPPPPLLDO.....',
  '...ODLLLPPPPLLLDO.....',
  '...ODLOLLLLLLOLDO.....',
  '...ODLOLLLLLLOLDO.....',
  '...OPPOLLLLLLOPPO.....',
  '....OOOOOOOOOOOO......',
];
const LUMI_BLINK_EYES = { 6: '..OLLLLLLLLLLLLLLO....', 7: '..OLLEELLLLLLEELLO....' };
const TAIL_A = ['....................OS', '...................OLO', '..................OLO.', '..................OLO.', '..................OLO.', '.................OLO..', '................OLO...', '...............OLO....', '................OO....'];
const TAIL_B = ['......................', '....................S.', '...................OLO', '...................OLO', '..................OLO.', '.................OLO..', '................OLO...', '...............OLO....', '................OO....'];

export function buildStudio() {
  const base = new Layer();
  const rand = rng(8);
  // wall with subtle wallpaper and star dots
  base.rect(0, 0, GW, 62, K.wall);
  for (let x = 0; x < GW; x += 12) base.rect(x, 0, 6, 62, K.wall2);
  for (let i = 0; i < 46; i++) base.set(rand.int(0, GW - 1), rand.int(2, 58), K.wallDot);
  // skirting + floor
  base.rect(0, 60, GW, 2, K.woodLo);
  base.rect(0, 62, GW, 22, K.floor);
  for (let y = 65; y < GH; y += 4) base.hline(0, y, GW, K.floorLine);
  for (let y = 62, o = 0; y < GH; y += 4, o += 7) for (let x = (o % 30); x < GW; x += 30) base.vline(x, y, 4, K.floorLine);
  // rug
  for (let j = 0; j < 10; j++) { const w = 120 - Math.abs(j - 5) * 6; base.hline(150 - w / 2, 68 + j, w, j % 3 === 0 ? K.rugHi : K.rug); }

  // window
  const wx = 22, wy = 8, ww = 66, wh = 42;
  for (let j = 0; j < wh; j++) base.hline(wx, wy + j, ww, j < 14 ? K.sky0 : j < 28 ? K.sky1 : K.sky2);
  for (let j = 14; j < wh; j += 2) for (let i = (j % 4 ? 0 : 1); i < ww; i += 2) if (j === 14 || j === 28) base.set(wx + i, wy + j, j === 14 ? K.sky1 : K.sky2);
  // moon (crescent)
  base.disc(wx + 50, wy + 11, 6, C.pearl);
  base.disc(wx + 47, wy + 9, 5, K.sky0);
  base.set(wx + 54, wy + 13, C.rose).set(wx + 55, wy + 10, C.rose);
  // city of distant hills
  for (let i = 0; i < ww; i++) { const hh = 3 + Math.round(2 * Math.sin(i * 0.25) + Math.sin(i * 0.7)); base.vline(wx + i, wy + wh - hh, hh, mix('cosmic', 'midnight', 0.5)); }
  // frame + mullions
  base.rect(wx - 2, wy - 2, ww + 4, 2, K.frame).rect(wx - 2, wy + wh, ww + 4, 3, K.frame).rect(wx - 2, wy, 2, wh, K.frame).rect(wx + ww, wy, 2, wh, K.frame);
  base.rect(wx + ww / 2 - 1, wy, 2, wh, K.frame).rect(wx, wy + 20, ww, 2, K.frame);
  base.hline(wx - 2, wy - 2, ww + 4, K.frameHi).hline(wx - 3, wy + wh + 2, ww + 6, K.woodLo);
  // window sill plant
  base.rect(wx + 4, wy + wh - 4, 6, 4, K.pot).set(wx + 6, wy + wh - 6, K.leafHi).set(wx + 7, wy + wh - 7, K.leaf).set(wx + 5, wy + wh - 5, K.leaf).set(wx + 8, wy + wh - 5, K.leafHi).set(wx + 7, wy + wh - 8, C.blush);
  // curtain rod
  base.hline(10, 4, 90, K.frameHi).set(9, 3, C.blush).set(9, 4, C.blush).set(9, 5, C.blush).set(100, 3, C.blush).set(100, 4, C.blush).set(100, 5, C.blush);

  // picture frame with constellation
  base.rect(104, 12, 16, 12, K.wood).rect(105, 13, 14, 10, K.sky0).hline(104, 12, 16, K.woodHi);
  [[107, 20], [109, 16], [113, 18], [116, 15], [117, 21]].forEach(([x, y]) => base.set(x, y, C.pearl));
  base.rect(170, 10, 18, 14, K.wood).rect(171, 11, 16, 12, mix('cosmic', 'blush', 0.2)).hline(170, 10, 18, K.woodHi);
  base.disc(179, 17, 3, C.pearl).disc(178, 16, 2, mix('cosmic', 'blush', 0.2));
  // fairy light string
  for (let x = 102; x < 196; x++) base.set(x, 3 + Math.round(2.5 * Math.sin((x - 102) / 94 * Math.PI)), K.woodLo);

  // bookshelf
  const bx = 198, by = 10;
  base.rect(bx, by, 34, 50, K.woodLo).rect(bx + 2, by + 2, 30, 46, mix('midnight', 'cosmic', 0.3));
  [by + 16, by + 32, by + 48].forEach((y) => base.rect(bx, y, 34, 2, K.wood));
  base.hline(bx, by, 34, K.woodHi);
  const bookCols = [C.lavender, C.blush, K.frameHi, C.rose, mix('lavender', 'cosmic', 0.2), C.pearl, mix('blush', 'cosmic', 0.2)];
  [by + 2, by + 18, by + 34].forEach((sy, k) => {
    let x = bx + 3;
    while (x < bx + 30) {
      const w = rand.int(2, 3), hh = rand.int(9, 13);
      if (k === 0 && x > bx + 22) break;
      base.rect(x, sy + 14 - hh, w, hh, rand.pick(bookCols));
      base.set(x, sy + 14 - hh + 2, K.outline);
      x += w + (rand() > 0.8 ? 1 : 0);
    }
  });
  // succulent + crescent bookend on top shelf
  base.rect(bx + 24, by + 11, 6, 5, K.pot).set(bx + 26, by + 9, K.leafHi).set(bx + 27, by + 8, K.leaf).set(bx + 25, by + 10, K.leaf).set(bx + 28, by + 10, K.leafHi);
  base.disc(bx + 6, by + 51, 0, C.pearl);

  // tall floor plant left of desk
  // lavender telescope on a tripod, aimed at the window
  const tc = K.frameHi, tl = K.frame;
  for (let i = 0; i <= 14; i++) { base.set(50 - Math.round(i * 0.45), 66 + i, tl); base.set(50 + Math.round(i * 0.45), 66 + i, tl); }
  base.vline(50, 66, 14, tl);
  for (let i = 0; i < 22; i++) { const x = 40 + i, y = 68 - Math.round(i * 0.42); base.rect(x, y - 1, 1, 3, i < 4 ? C.blush : tc); base.set(x, y - 1, i < 4 ? C.rose : C.pearl); }
  base.rect(38, 66, 3, 5, C.blush).rect(61, 57, 2, 3, K.woodLo).rect(48, 64, 4, 2, tl);
  // floor cushion
  for (let j = 0; j < 5; j++) base.hline(14 + Math.abs(2 - j), 75 + j, 26 - Math.abs(2 - j) * 2, j === 0 ? K.curHi : K.cur);
  base.hline(18, 77, 18, K.curLo);

  // desk
  base.rect(104, 52, 88, 3, K.woodHi).rect(104, 55, 88, 2, K.wood);
  base.rect(108, 57, 3, 16, K.wood).rect(185, 57, 3, 16, K.wood).rect(140, 57, 46, 8, K.woodLo);
  base.hline(142, 60, 42, K.wood);
  // monitor
  base.rect(124, 20, 44, 28, K.bezel).rect(126, 22, 40, 23, K.screen);
  base.hline(124, 20, 44, K.bezelHi);
  base.rect(143, 48, 6, 3, K.bezel).rect(138, 51, 16, 1, K.bezelHi);
  // keyboard + mouse
  base.rect(128, 50, 30, 2, K.bezelHi);
  for (let x = 129; x < 157; x += 2) base.set(x, 50, K.bezel);
  base.rect(161, 50, 3, 2, K.bezelHi);
  // mug
  base.rect(167, 45, 6, 7, C.blush).rect(173, 46, 2, 1, C.blush).rect(174, 47, 1, 3, C.blush).rect(173, 49, 2, 1, C.blush).hline(167, 45, 6, C.rose);
  base.set(169, 47, C.pearl).set(170, 48, C.pearl);
  // lamp
  base.rect(178, 50, 8, 2, K.frame).vline(181, 36, 14, K.frameHi);
  base.rect(176, 32, 10, 4, C.lavender).hline(177, 31, 8, K.frameHi).rect(178, 36, 6, 1, C.pearl);
  // stack of books on desk
  base.rect(106, 48, 12, 2, C.lavender).rect(107, 46, 10, 2, C.blush).rect(105, 50, 14, 2, K.frameHi);

  // ---------------- animated layers
  const layers = [];
  const css = [];
  const frame2 = (cls, a, b, dur, name) => {
    css.push(kf(name, { 0: 'opacity:1', 50: 'opacity:0', 100: 'opacity:0' }));
    css.push(kf(name + 'b', { 0: 'opacity:0', 50: 'opacity:1', 100: 'opacity:1' }));
    css.push(`.${cls}a{animation:${name} ${dur}s steps(1) infinite}.${cls}b{animation:${name}b ${dur}s steps(1) infinite;opacity:0}`);
    layers.push(a.toSvg({ class: `${cls}a` }), b.toSvg({ class: `${cls}b rm-hide` }));
  };

  // stars in the window
  const stars = [[wx + 6, wy + 4], [wx + 15, wy + 9], [wx + 26, wy + 3], [wx + 38, wy + 15], [wx + 9, wy + 16], [wx + 60, wy + 24], [wx + 30, wy + 12], [wx + 44, wy + 5]];
  stars.forEach(([x, y], i) => layers.push(new Layer().set(x, y, i % 3 ? C.pearl : C.rose).toSvg({ class: 'stw', style: `animation-delay:${-i * 0.7}s;animation-duration:${2.4 + (i % 4) * 0.8}s` })));
  css.push(kf('stw', { 0: 'opacity:.2', 50: 'opacity:1', 100: 'opacity:.2' }), '.stw{animation:stw 3s steps(4) infinite}');

  // clouds drifting (clipped to the window)
  const cloud = new Layer();
  [[0, 2, 10], [2, 1, 6], [3, 0, 3], [-2, 3, 14]].forEach(([dx, dy, w]) => cloud.hline(wx + 4 + dx, wy + 24 + dy, w, mix('cosmic', 'lavender', 0.35)));
  [[0, 1, 8], [2, 0, 4], [-1, 2, 11]].forEach(([dx, dy, w]) => cloud.hline(wx + 30 + dx, wy + 30 + dy, w, mix('cosmic', 'lavender', 0.28)));
  css.push(kf('cloud', { 0: 'transform:translateX(-90px)', 100: 'transform:translateX(330px)' }), '.cloud{animation:cloud 38s linear infinite}');
  layers.push(h('g', { 'clip-path': 'url(#win)' }, cloud.toSvg({ class: 'cloud rm-hide' })));
  // falling star
  const fs = new Layer().set(wx + 20, wy + 2, C.pearl).set(wx + 19, wy + 1, C.rose).set(wx + 18, wy + 0, mix('rose', 'sky0', 0.5));
  css.push(kf('fstar', { 0: 'transform:translate(0,0);opacity:0', 2: 'opacity:1', 9: 'transform:translate(140px,70px);opacity:0', 100: 'transform:translate(140px,70px);opacity:0' }), '.fstar{animation:fstar 14s linear 3s infinite;opacity:0}');
  layers.push(h('g', { 'clip-path': 'url(#win)' }, fs.toSvg({ class: 'fstar rm-hide' })));

  // curtains (two frames)
  const curtain = (sway) => {
    const L = new Layer();
    for (let y = 5; y < 56; y++) {
      const off = Math.round(sway * Math.sin(y / 9));
      const w = 10 + Math.round((y / 56) * 3);
      L.hline(12 + off, y, w, K.cur);
      L.set(12 + off + 3, y, K.curLo).set(12 + off + 7, y, K.curLo).set(12 + off + 1, y, K.curHi);
      L.hline(88 - off - w + 10, y, w, K.cur);
      L.set(88 - off + 2, y, K.curLo).set(88 - off + 6, y, K.curLo).set(88 - off + 8, y, K.curHi);
    }
    L.rect(13, 30, 10, 2, C.blush).rect(87, 30, 10, 2, C.blush);
    return L;
  };
  frame2('cur', curtain(0), curtain(1), 3.2, 'curt');
  // floor plant stands in front of the curtain
  const front = new Layer();
  const px0 = -8;
  front.rect(92 + px0, 64, 10, 8, K.pot).hline(91 + px0, 64, 12, mix('blush', 'cosmic', 0.25));
  const leaves = [[96, 62, 0], [94, 58, -1], [99, 57, 1], [93, 53, -1], [98, 51, 1], [95, 47, 0], [100, 46, 1], [92, 49, -1]];
  leaves.forEach(([x, y, d], i) => { front.rect(x + px0, y, 3, 2, i % 2 ? K.leaf : K.leafHi); front.set(x + px0 + d + 1, y - 1, K.leaf); });
  front.vline(97 + px0, 47, 17, K.leaf);
  front.set(95 + px0, 45, C.blush).set(100 + px0, 44, C.blush);

  layers.push(front.toSvg());


  // monitor code
  const code = [];
  const lines = [[0, 8, C.blush, 14, C.mist], [2, 12, C.lavender, 10, C.pearl], [2, 6, C.mist, 18, C.lavender], [4, 10, C.rose, 8, C.mist], [2, 14, C.lavender], [0, 4, C.blush], [2, 9, C.mist, 12, C.lavender]];
  lines.forEach((ln, i) => {
    const L = new Layer();
    let x = 128 + ln[0];
    for (let k = 1; k < ln.length; k += 2) { L.hline(x, 24 + i * 3, ln[k], ln[k + 1]); x += ln[k] + 2; }
    code.push(L.toSvg({ class: 'cl', style: `animation-delay:${r(i * 0.55, 2)}s` }));
  });
  css.push(kf('cl', { 0: 'opacity:0', 8: 'opacity:1', 85: 'opacity:1', 92: 'opacity:0', 100: 'opacity:0' }), '.cl{animation:cl 7s steps(1) infinite}');
  layers.push(code);
  layers.push(new Layer().rect(128, 45, 1, 2, C.pearl).toSvg({ class: 'cur1' }));
  css.push(kf('cb', { 0: 'opacity:1', 50: 'opacity:0', 100: 'opacity:0' }), '.cur1{animation:cb 1s steps(1) infinite}');
  // monitor power LED + router lights on shelf
  layers.push(new Layer().set(165, 46, C.blush).toSvg({ class: 'led' }));
  const router = new Layer().rect(bx + 4, by + 41, 10, 3, K.bezel);
  layers.push(router.toSvg());
  [0, 1, 2].forEach((i) => layers.push(new Layer().set(bx + 6 + i * 3, by + 42, [C.blush, C.lavender, C.pearl][i]).toSvg({ class: 'led', style: `animation-delay:${-i * 0.4}s;animation-duration:${1.2 + i * 0.5}s` })));
  css.push(kf('led', { 0: 'opacity:1', 50: 'opacity:.2', 100: 'opacity:1' }), '.led{animation:led 1.6s steps(2) infinite}');

  // fairy lights
  for (let i = 0; i < 9; i++) {
    const x = 106 + i * 10;
    const y = 4 + Math.round(2.5 * Math.sin((x - 102) / 94 * Math.PI));
    layers.push(new Layer().set(x, y, [C.blush, C.pearl, C.lavender][i % 3]).set(x, y + 1, [C.rose, C.mist, C.lavender][i % 3]).toSvg({ class: i % 2 ? 'fl1' : 'fl2' }));
  }
  css.push(kf('fl', { 0: 'opacity:1', 50: 'opacity:.3', 100: 'opacity:1' }), '.fl1{animation:fl 2.4s steps(2) infinite}.fl2{animation:fl 2.4s steps(2) -1.2s infinite}');

  // coffee steam (3 frames)
  const steam = [[[169, 43], [170, 42], [169, 41], [170, 39]], [[170, 43], [169, 42], [170, 40], [169, 39]], [[169, 42], [171, 41], [170, 40], [171, 38]]];
  steam.forEach((pts, i) => {
    const L = new Layer();
    pts.forEach(([x, y]) => L.set(x, y, mix('pearl', 'cosmic', 0.35)));
    layers.push(L.toSvg({ class: `st${i} rm-hide` }));
  });
  for (let i = 0; i < 3; i++) {
    const f = { 0: 'opacity:0' };
    f[r((i / 3) * 100, 2)] = 'opacity:1';
    f[r(((i + 1) / 3) * 100, 2)] = 'opacity:0';
    f[100] = 'opacity:0';
    css.push(`@keyframes st${i}{${Object.entries(f).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}%{${v}}`).join('')}}.st${i}{animation:st${i} 1.5s steps(1) infinite}`);
  }

  // Lumi (pixel) on the desk, left of the monitor: body + blink + tail frames
  const lx = 101, ly = 32;
  const lumiBody = new Layer().sprite(lx, ly, LUMI, LUMI_LEGEND);
  const breathe = new Layer().sprite(lx, ly - 1, LUMI.slice(0, 11), LUMI_LEGEND);
  frame2('lb', lumiBody, new Layer().sprite(lx, ly, LUMI, LUMI_LEGEND).sprite(lx, ly - 1, LUMI.slice(0, 4), LUMI_LEGEND), 3.6, 'lbr');
  const blink = new Layer();
  Object.entries(LUMI_BLINK_EYES).forEach(([row, str]) => blink.sprite(lx, ly + Number(row), [row === '6' ? str : '..OLLLLLLLLLLLLLLO....'], LUMI_LEGEND));
  blink.hline(lx + 5, ly + 7, 2, K.outline).hline(lx + 13, ly + 7, 2, K.outline);
  css.push(kf('blk', { 0: 'opacity:0', 92: 'opacity:0', 93: 'opacity:1', 97: 'opacity:1', 98: 'opacity:0', 100: 'opacity:0' }), '.blk{animation:blk 5.5s steps(1) infinite;opacity:0}');
  layers.push(blink.toSvg({ class: 'blk rm-hide' }));
  frame2('tl', new Layer().sprite(lx, ly + 10, TAIL_A, LUMI_LEGEND), new Layer().sprite(lx, ly + 10, TAIL_B, LUMI_LEGEND), 1.8, 'tail');
  void breathe;

  // soft lamp glow + monitor glow (smooth light over pixels)
  const glow = [
    h('path', { d: `M${177 * S} ${36 * S}L${170 * S} ${52 * S}H${192 * S}L${185 * S} ${36 * S}Z`, fill: 'url(#lampG)', class: 'lg' }),
    h('ellipse', { cx: 146 * S, cy: 34 * S, rx: 34 * S, ry: 22 * S, fill: 'url(#monG)' }),
    h('ellipse', { cx: 55 * S, cy: 29 * S, rx: 40 * S, ry: 26 * S, fill: 'url(#moonG)' }),
  ];
  css.push(kf('lg', { 0: 'opacity:.7', 50: 'opacity:1', 100: 'opacity:.7' }), '.lg{animation:lg 4s ease-in-out infinite}');

  const defs = [
    h('clipPath', { id: 'win' }, h('rect', { x: wx * S, y: wy * S, width: ww * S, height: wh * S })),
    h('linearGradient', { id: 'lampG', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, 'stop-color': C.pearl, 'stop-opacity': 0.4 }), h('stop', { offset: 1, 'stop-color': C.blush, 'stop-opacity': 0 })),
    h('radialGradient', { id: 'monG' }, h('stop', { offset: 0, 'stop-color': C.lavender, 'stop-opacity': 0.18 }), h('stop', { offset: 1, 'stop-color': C.lavender, 'stop-opacity': 0 })),
    h('radialGradient', { id: 'moonG' }, h('stop', { offset: 0, 'stop-color': C.pearl, 'stop-opacity': 0.12 }), h('stop', { offset: 1, 'stop-color': C.pearl, 'stop-opacity': 0 })),
    h('clipPath', { id: 'room' }, h('rect', { x: 0, y: 0, width: GW * S, height: GH * S, rx: 28 })),
  ];
  const W = GW * S, H = GH * S;
  const svg = doc({
    w: W, h: H,
    title: 'Pixel-art celestial coding studio',
    desc: 'Fictional pixel-art scene: a lavender-and-midnight room with a moonlit window, drifting clouds, twinkling and falling stars, gently swaying curtains, fairy lights, a bookshelf, plants, a desk lamp, a steaming mug and a monitor showing code. Pixel Lumi sits beside the monitor, breathing, blinking and swishing a star-tipped tail. It is an artistic environment, not a real room.',
    css: css.join(''), defs,
    body: [h('g', { 'clip-path': 'url(#room)', 'shape-rendering': 'crispEdges' }, base.toSvg(), layers, h('g', { 'shape-rendering': 'auto' }, glow)),
      h('rect', { x: 0.75, y: 0.75, width: W - 1.5, height: H - 1.5, rx: 28, stroke: C.lavender, 'stroke-opacity': 0.5, 'stroke-width': 1.5 })],
  });
  return [writeAtomic('assets/sections/coding-studio.svg', svg)];
}
