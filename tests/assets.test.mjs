import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { ROOT, C, P, contrast, mix } from '../scripts/lib/svg.mjs';
import { createTypesetter } from '../scripts/lib/type.mjs';
import { validateAll, validateSvg, paletteDistance, TOTAL_BUDGET } from '../scripts/validate-assets.mjs';

test('every committed SVG passes validation and the total stays in budget', () => {
  const { results, total } = validateAll([resolve(ROOT, 'assets')]);
  assert.ok(results.length >= 70, `expected the full asset set, found ${results.length}`);
  const failures = results.filter((r) => r.errors.length).map((r) => `${r.rel}: ${r.errors.join('; ')}`);
  assert.deepEqual(failures, []);
  assert.ok(total <= TOTAL_BUDGET, `total ${total} bytes`);
});

test('palette check accepts blends and rejects other hues', () => {
  for (const hex of Object.values(P)) assert.ok(paletteDistance(hex) < 0.01, hex);
  assert.ok(paletteDistance(mix('cosmic', 'lavender', 0.35)) < 1.5);
  assert.ok(paletteDistance(mix(mix('blush', 'pearl', 0.35), 'midnight', 0.5)) < 1.5, 'blend of blends');
  for (const bad of ['#00FF00', '#00FFFF', '#FF8800', '#FF0000', '#FFFFFF', '#808080']) assert.ok(paletteDistance(bad) > 10, bad);
});

test('validator catches the failure modes it promises to catch', () => {
  const base = (inner, css = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10" role="img"><title>t</title><style>${css}</style>${inner}</svg>`;
  const errs = (svg) => validateSvg('/virtual/assets/sections/x.svg', svg).errors.join(' | ');
  assert.equal(errs(base('<rect fill="#B794F6" width="1" height="1"/>')), '');
  assert.match(errs(base('<rect fill="#00FF00"/>')), /off-palette/);
  assert.match(errs(base('<rect fill="red"/>')), /named colour/);
  assert.match(errs(base('<text>hi</text>')), /<text>/);
  assert.match(errs(base('<script>1</script>')), /<script>/);
  assert.match(errs(base('<foreignObject/>')), /foreignObject/);
  assert.match(errs(base('<use href="https://x.test/a.svg#b"/>')), /external reference/);
  assert.match(errs(base('<rect fill="url(#nope)"/>')), /unresolved reference #nope/);
  assert.match(errs(base('<g id="a"/><g id="a"/>')), /duplicate id/);
  assert.match(errs(base('<circle><animate attributeName="r"/></circle>')), /SMIL/);
  assert.match(errs(base('', '@keyframes a{0%{opacity:0}}')), /prefers-reduced-motion/);
  assert.match(errs(base('<rect onclick="x()"/>')), /event handler/);
  assert.match(errs('<svg><broken'), /XML/);
});

test('text colours meet WCAG contrast on the midnight background', () => {
  const bg = P.midnight;
  for (const [name, c, min] of [['pearl', C.pearl, 7], ['mist', C.mist, 4.5], ['lavender', C.lavender, 4.5], ['blush', C.blush, 4.5]]) {
    assert.ok(contrast(c, bg) >= min, `${name} ${contrast(c, bg).toFixed(2)} < ${min}`);
  }
  // panels ("ink") are slightly lighter than midnight; body text must still pass there
  assert.ok(contrast(C.mist, C.ink) >= 4.5, `mist on ink ${contrast(C.mist, C.ink).toFixed(2)}`);
});

test('typesetter measures, wraps and refuses missing glyphs', () => {
  const T = createTypesetter('t');
  const w = T.measure('Lumi', { font: 'sans5', size: 20 });
  assert.ok(w > 30 && w < 70, `width ${w}`);
  const p = T.para('one two three four five six seven eight nine ten', { font: 'sans5', size: 16, x: 0, y: 0, maxWidth: 120 });
  assert.ok(p.lines.length > 1);
  for (const line of p.lines) assert.ok(T.measure(line, { font: 'sans5', size: 16 }) <= 120.5, line);
  assert.throws(() => T.text('↳ x', { font: 'mono5', size: 12, x: 0, y: 0 }), /Missing glyph/);
});
