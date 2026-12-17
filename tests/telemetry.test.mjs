import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCalendarHtml, calendarStats, languageOf, bytesByLanguage, mergeLanguageTotals, mascotState } from '../scripts/lib/telemetry.mjs';
import { renderObservatory, renderGarden, renderMascotStatus, describeEvent } from '../scripts/art/telemetry-art.mjs';
import { validateSvg } from '../scripts/validate-assets.mjs';

function calendarFixture({ start = '2025-12-14', n = 369, counts = {} } = {}) {
  let html = '<table class="ContributionCalendar-grid">';
  const d0 = Date.parse(`${start}T00:00:00Z`);
  for (let i = 0; i < n; i++) {
    const date = new Date(d0 + i * 86400000).toISOString().slice(0, 10);
    const c = counts[date] ?? 0;
    const level = c === 0 ? 0 : c < 3 ? 1 : c < 6 ? 2 : c < 10 ? 3 : 4;
    html += `<td tabindex="0" data-date="${date}" id="contribution-day-component-${i}" data-level="${level}" class="ContributionCalendar-day"></td>`;
    html += `<tool-tip for="contribution-day-component-${i}" class="sr-only">${c === 0 ? 'No contributions' : `${c} contribution${c === 1 ? '' : 's'}`} on somewhere.</tool-tip>`;
  }
  const total = Object.values(counts).reduce((s, v) => s + v, 0);
  return `${html}</table><h2>${total.toLocaleString('en-US')}\n contributions\n in the last year</h2>`;
}

test('parses the public calendar, including counts with thousands separators', () => {
  const html = calendarFixture({ counts: { '2026-04-05': 2, '2026-05-24': 9, '2026-12-16': 1234 } });
  const cal = parseCalendarHtml(html);
  assert.equal(cal.days.length, 369);
  assert.equal(cal.total, 1245);
  assert.equal(cal.stated, 1245);
  assert.deepEqual(cal.days.find((d) => d[0] === '2026-05-24'), ['2026-05-24', 9, 3]);
});

test('rejects markup that is not a calendar or is truncated', () => {
  assert.throws(() => parseCalendarHtml('<html>rate limited</html>'), /not recognised/);
  assert.throws(() => parseCalendarHtml(calendarFixture({ n: 40 })), /too short/);
  assert.throws(() => parseCalendarHtml(null), /not recognised/);
});

test('streaks, weekdays and busiest month come only from the window', () => {
  const days = [
    ['2026-12-10', 1, 1], ['2026-12-11', 2, 1], ['2026-12-12', 3, 1], ['2026-12-13', 0, 0],
    ['2026-12-14', 0, 0], ['2026-12-15', 4, 2], ['2026-12-16', 5, 2], ['2026-12-17', 0, 0],
  ];
  const s = calendarStats(days, '2026-12-17');
  assert.equal(s.total, 15);
  assert.equal(s.activeDays, 5);
  assert.equal(s.longest, 3);
  assert.equal(s.current, 2, 'today may still be in progress, so the streak through yesterday counts');
  assert.equal(s.weekday.reduce((a, b) => a + b, 0), 15);
  // 10 Dec 2026 is a Thursday; the array runs Monday..Sunday
  assert.deepEqual(s.weekday, [0, 4, 5, 1, 2, 3, 0]);
  assert.deepEqual(s.busiestMonth, { month: '2026-12', count: 15 });
  assert.equal(calendarStats([], '2026-12-17').longest, 0);
});

test('language bytes skip vendored, generated, lock, markup and fork code', () => {
  assert.equal(languageOf('src/app.ts'), 'TypeScript');
  assert.equal(languageOf('frontend/node_modules/react/index.js'), null);
  assert.equal(languageOf('.next/server/page.js'), null);
  assert.equal(languageOf('backend/staticfiles/admin/js/core.js'), null);
  assert.equal(languageOf('app/migrations/0001_initial.py'), null);
  assert.equal(languageOf('package-lock.json'), null);
  assert.equal(languageOf('styles/site.css'), null);
  assert.equal(languageOf('web/bundle.min.js'), null);
  const tree = [
    { type: 'blob', path: 'examples/price-watcher-ts/index.ts', size: 100 },
    { type: 'blob', path: 'examples/other/index.ts', size: 900 },
    { type: 'tree', path: 'examples', size: 0 },
    { type: 'blob', path: 'README.md', size: 50 },
    null,
  ];
  assert.deepEqual(bytesByLanguage(tree, { prefix: 'examples/price-watcher-ts/' }), { TypeScript: 100 });
  assert.deepEqual(mergeLanguageTotals([{ Python: 5, Go: 1 }, { Python: 2 }]), [{ name: 'Python', bytes: 7 }, { name: 'Go', bytes: 1 }]);
});

test('Lumi state follows public activity age and type', () => {
  const ev = (type, createdAt, extra = {}) => ({ type, createdAt, own: true, repo: 'diyaitis/x', ...extra });
  assert.equal(mascotState([ev('PushEvent', '2026-12-16')], '2026-12-17').state, 'coding');
  assert.equal(mascotState([ev('PullRequestEvent', '2026-12-17')], '2026-12-17').state, 'inspect');
  assert.equal(mascotState([ev('ReleaseEvent', '2026-12-15')], '2026-12-17').state, 'celebrate');
  assert.equal(mascotState([ev('CreateEvent', '2026-12-17', { refType: 'repository' })], '2026-12-17').state, 'celebrate');
  assert.equal(mascotState([ev('DiscussionEvent', '2026-12-16')], '2026-12-17').state, 'reading');
  assert.equal(mascotState([ev('PushEvent', '2026-12-10')], '2026-12-17').state, 'stargaze');
  assert.equal(mascotState([ev('PushEvent', '2026-11-01')], '2026-12-17').state, 'sleeping');
  assert.equal(mascotState([], '2026-12-17').state, 'sleeping');
  assert.equal(mascotState([{ type: 'PushEvent' }, null, 'junk'], '2026-12-17').state, 'sleeping');
});

test('activity outside the owner’s repositories is never named', () => {
  assert.equal(describeEvent({ type: 'PushEvent', own: true, repo: 'diyaitis/lenny-growth-assistant' }), 'pushed to lenny-growth-assistant');
  assert.equal(describeEvent({ type: 'DiscussionEvent', own: false, repo: null }), 'took part in a GitHub discussion');
  assert.equal(describeEvent({ type: 'SomethingNew', own: false, repo: null }), 'had public activity');
});

test('renderers degrade honestly with no data, and stay valid SVG', () => {
  const empty = { user: 'diyaitis', sections: {} };
  for (const [name, svg] of [
    ['observatory', renderObservatory(empty, '2026-12-17')],
    ['garden', renderGarden(empty, '2026-12-17')],
    ['mascot', renderMascotStatus(empty, '2026-12-17').svg],
  ]) {
    const r = validateSvg(`/virtual/assets/generated/${name}.svg`, svg);
    assert.deepEqual(r.errors, [], `${name}: ${r.errors.join('; ')}`);
  }
  assert.match(renderObservatory(empty, '2026-12-17'), /unavailable/);
});

test('rendering is deterministic for the same input', () => {
  const data = { user: 'diyaitis', sections: { calendar: { asOf: '2026-12-17', days: parseCalendarHtml(calendarFixture({ counts: { '2026-12-16': 5 } })).days } } };
  assert.equal(renderGarden(data, '2026-12-17'), renderGarden(data, '2026-12-17'));
  assert.equal(renderObservatory(data, '2026-12-17'), renderObservatory(data, '2026-12-17'));
});

test('stale sections are labelled with their refresh date', () => {
  const data = { user: 'diyaitis', sections: { calendar: { asOf: '2026-12-10', days: parseCalendarHtml(calendarFixture({ start: '2025-12-07' })).days } } };
  assert.match(renderGarden(data, '2026-12-17'), /last refreshed Dec 10, 2026/);
});

test('a failed refresh keeps the last known good data and still renders', async (t) => {
  const { mkdtempSync, writeFileSync, readFileSync, existsSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { run } = await import('../scripts/generate-telemetry.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'telemetry-'));
  const cachePath = join(dir, 'telemetry.json');
  const days = parseCalendarHtml(calendarFixture({ counts: { '2026-12-01': 3 } })).days;
  writeFileSync(cachePath, JSON.stringify({ schema: 1, user: 'diyaitis', sections: { calendar: { asOf: '2026-12-10', source: 'public-calendar', days } } }));
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('network down'); };
  t.after(() => { globalThis.fetch = realFetch; });
  const { report } = await run({ today: '2026-12-17', cachePath, outDir: dir });
  assert.match(report.calendar, /kept last good \(2026-12-10\)/);
  assert.match(report.profile, /unavailable/);
  const cached = JSON.parse(readFileSync(cachePath, 'utf8'));
  assert.equal(cached.sections.calendar.asOf, '2026-12-10');
  assert.equal(cached.sections.calendar.days.length, days.length);
  for (const f of ['observatory', 'garden', 'mascot-status']) assert.ok(existsSync(join(dir, 'assets/generated', `${f}.svg`)));
  assert.match(readFileSync(join(dir, 'assets/generated/garden.svg'), 'utf8'), /last refreshed Dec 10, 2026/);
});

test('a corrupt cache file is ignored rather than crashing', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { run } = await import('../scripts/generate-telemetry.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'telemetry-'));
  const cachePath = join(dir, 'telemetry.json');
  writeFileSync(cachePath, '{ not json');
  const res = await run({ offline: true, today: '2026-12-17', cachePath, outDir: dir });
  assert.equal(res.asOf, '2026-12-17');
});
