// Text-to-outline engine.
//
// GitHub renders README images through <img>, where web fonts cannot be loaded and system fonts
// differ per OS (so text would overflow on some machines). Instead, every string is laid out here
// with real font metrics + kerning and emitted as vector outlines:
//   * text()  -> each glyph is defined once in <defs> (font units) and placed with <use>.
//                Compact for body copy; fill is inherited, so any solid colour works.
//   * path()  -> one absolute <path> for the whole run. Larger, but a gradient fill spans the
//                full word, so it is used for display titles.
// The OFL fonts live in /fonts with their licences.
import opentype from 'opentype.js';
import { resolve } from 'node:path';
import { ROOT, r, esc } from './svg.mjs';

const FILES = {
  serif5: 'CormorantGaramond-500.ttf',
  serif6: 'CormorantGaramond-600.ttf',
  serif7: 'CormorantGaramond-700.ttf',
  serifI5: 'CormorantGaramond-500Italic.ttf',
  serifI6: 'CormorantGaramond-600Italic.ttf',
  sans5: 'Manrope-500.ttf',
  sans6: 'Manrope-600.ttf',
  sans7: 'Manrope-700.ttf',
  mono5: 'JetBrainsMono-500.ttf',
  mono7: 'JetBrainsMono-700.ttf',
};
const KEYS = Object.keys(FILES);
const cache = new Map();

export function font(key) {
  if (!FILES[key]) throw new Error(`Unknown font key "${key}"`);
  if (!cache.has(key)) cache.set(key, opentype.loadSync(resolve(ROOT, 'fonts', FILES[key])));
  return cache.get(key);
}

export function metrics(key, size) {
  const f = font(key);
  const s = size / f.unitsPerEm;
  return {
    ascender: f.ascender * s,
    descender: f.descender * s,
    cap: (f.tables.os2.sCapHeight || f.ascender * 0.7) * s,
    xh: (f.tables.os2.sxHeight || f.ascender * 0.5) * s,
  };
}

/** Lay out a string: returns glyphs with x offsets in font units, plus total advance (font units). */
function layout(text, key, ls = 0) {
  const f = font(key);
  const glyphs = f.stringToGlyphs(text);
  // Refuse to render tofu: every visible character must exist in the font.
  const chars = [...text];
  if (glyphs.length === chars.length) {
    glyphs.forEach((g, i) => {
      if (g.index === 0 && !/\s/.test(chars[i])) throw new Error(`Missing glyph "${chars[i]}" (U+${chars[i].codePointAt(0).toString(16).toUpperCase()}) in font ${key} for text "${text}"`);
    });
  } else if (glyphs.some((g) => g.index === 0)) {
    throw new Error(`Missing glyph in font ${key} for text "${text}"`);
  }
  const track = ls * f.unitsPerEm;
  let x = 0;
  const out = [];
  glyphs.forEach((g, i) => {
    out.push({ g, x });
    x += g.advanceWidth;
    if (i < glyphs.length - 1) x += f.getKerningValue(g, glyphs[i + 1]) + track;
  });
  return { f, out, advance: x };
}

/** Convert opentype commands to compact relative path data, rounding absolute coords first. */
function toRelative(commands, dec, sx = 1, sy = 1, ox = 0, oy = 0) {
  const p = 10 ** dec;
  const R = (v) => Math.round(v * p) / p;
  let cx = 0, cy = 0, startX = 0, startY = 0;
  let out = '';
  const num = (v) => {
    const s = String(r(v, dec));
    return s;
  };
  const push = (cmd, nums) => {
    let s = cmd;
    nums.forEach((n, i) => {
      const t = num(n);
      s += (i === 0 || t.startsWith('-') ? '' : ' ') + t;
    });
    out += s;
  };
  for (const c of commands) {
    const X = (v) => R(ox + v * sx);
    const Y = (v) => R(oy + v * sy);
    if (c.type === 'M') {
      const x = X(c.x), y = Y(c.y);
      push('m', [x - cx, y - cy]);
      cx = startX = x; cy = startY = y;
    } else if (c.type === 'L') {
      const x = X(c.x), y = Y(c.y);
      if (x === cx && y === cy) continue;
      if (y === cy) push('h', [x - cx]);
      else if (x === cx) push('v', [y - cy]);
      else push('l', [x - cx, y - cy]);
      cx = x; cy = y;
    } else if (c.type === 'Q') {
      const x1 = X(c.x1), y1 = Y(c.y1), x = X(c.x), y = Y(c.y);
      push('q', [x1 - cx, y1 - cy, x - cx, y - cy]);
      cx = x; cy = y;
    } else if (c.type === 'C') {
      const x1 = X(c.x1), y1 = Y(c.y1), x2 = X(c.x2), y2 = Y(c.y2), x = X(c.x), y = Y(c.y);
      push('c', [x1 - cx, y1 - cy, x2 - cx, y2 - cy, x - cx, y - cy]);
      cx = x; cy = y;
    } else if (c.type === 'Z') {
      out += 'z';
      cx = startX; cy = startY;
    }
  }
  return out;
}

/**
 * One typesetter per SVG document. It remembers which glyphs were used so that defs() emits
 * each outline exactly once.
 */
export function createTypesetter(prefix = 'g') {
  const used = new Map();

  const glyphId = (key, g) => {
    const k = `${key}:${g.index}`;
    if (!used.has(k)) {
      const f = font(key);
      const path = g.getPath(0, 0, f.unitsPerEm);
      const d = toRelative(path.commands, 0);
      used.set(k, { id: `${prefix}${KEYS.indexOf(key).toString(36)}${g.index.toString(36)}`, d });
    }
    return used.get(k);
  };

  const api = {
    measure(text, { font: key = 'sans5', size = 16, ls = 0 } = {}) {
      const { f, advance } = layout(text, key, ls);
      return (advance * size) / f.unitsPerEm;
    },

    /** Greedy word wrap using real advances. */
    wrap(text, { font: key = 'sans5', size = 16, ls = 0, maxWidth }) {
      const words = String(text).split(/\s+/).filter(Boolean);
      const lines = [];
      let line = '';
      for (const w of words) {
        const trial = line ? `${line} ${w}` : w;
        if (!line || api.measure(trial, { font: key, size, ls }) <= maxWidth) line = trial;
        else {
          lines.push(line);
          line = w;
        }
      }
      if (line) lines.push(line);
      return lines;
    },

    /** Glyph-instanced text. anchor: start | middle | end. Returns a <g>. */
    text(text, { font: key = 'sans5', size = 16, x = 0, y = 0, anchor = 'start', fill, ls = 0, opacity, cls, style, id, attrs = {} } = {}) {
      const { f, out, advance } = layout(String(text), key, ls);
      const s = size / f.unitsPerEm;
      const w = advance * s;
      const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
      const uses = out
        .filter(({ g }) => g.path && g.path.commands && g.path.commands.length)
        .map(({ g, x: gx }) => `<use href="#${glyphId(key, g).id}"${gx ? ` x="${Math.round(gx)}"` : ''}/>`)
        .join('');
      const a = [
        id && `id="${id}"`,
        cls && `class="${cls}"`,
        `transform="translate(${r(x0, 2)} ${r(y, 2)}) scale(${r(s, 5)})"`,
        fill && `fill="${fill}"`,
        opacity !== undefined && `opacity="${opacity}"`,
        style && `style="${style}"`,
        ...Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`),
      ].filter(Boolean);
      return `<g ${a.join(' ')}>${uses}</g>`;
    },

    /** Single absolute path (for gradient-filled display text). Returns {d, width}. */
    outline(text, { font: key = 'serif7', size = 40, x = 0, y = 0, anchor = 'start', ls = 0, dec = 1 } = {}) {
      const { f, out, advance } = layout(String(text), key, ls);
      const s = size / f.unitsPerEm;
      const w = advance * s;
      const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
      const cmds = [];
      for (const { g, x: gx } of out) {
        const p = g.getPath(0, 0, f.unitsPerEm);
        for (const c of p.commands) {
          const m = { ...c };
          for (const [kx, ky] of [['x', 'y'], ['x1', 'y1'], ['x2', 'y2']]) {
            if (m[kx] !== undefined) m[kx] = m[kx] + gx;
            if (m[ky] !== undefined) m[ky] = m[ky];
          }
          cmds.push(m);
        }
      }
      return { d: toRelative(cmds, dec, s, s, x0, y), width: w, x0 };
    },

    path(text, opts = {}) {
      const { d } = api.outline(text, opts);
      const { fill, opacity, cls, style, id, stroke, strokeWidth } = opts;
      const a = [
        id && `id="${id}"`,
        cls && `class="${cls}"`,
        `d="${d}"`,
        fill && `fill="${fill}"`,
        stroke && `stroke="${stroke}"`,
        strokeWidth && `stroke-width="${strokeWidth}"`,
        opacity !== undefined && `opacity="${opacity}"`,
        style && `style="${style}"`,
      ].filter(Boolean);
      return `<path ${a.join(' ')}/>`;
    },

    /** Paragraph: wraps and stacks lines. Returns {svg, lines, height}. */
    para(text, { font: key = 'sans5', size = 18, x = 0, y = 0, maxWidth = 400, lh = 1.45, balance = false, ...rest }) {
      let lines = api.wrap(text, { font: key, size, maxWidth, ls: rest.ls });
      if (balance && lines.length > 1) {
        // shrink the measure until another line would be needed: evens out ragged/orphan lines
        let lo = maxWidth / lines.length, hi = maxWidth;
        for (let i = 0; i < 18; i++) {
          const mid = (lo + hi) / 2;
          if (api.wrap(text, { font: key, size, maxWidth: mid, ls: rest.ls }).length > lines.length) lo = mid; else hi = mid;
        }
        lines = api.wrap(text, { font: key, size, maxWidth: hi, ls: rest.ls });
      }
      const svg = lines.map((ln, i) => api.text(ln, { font: key, size, x, y: y + i * size * lh, ...rest })).join('');
      return { svg, lines, height: lines.length * size * lh };
    },

    defs() {
      return [...used.values()].map(({ id, d }) => `<path id="${id}" d="${d}"/>`).join('');
    },
  };
  return api;
}
