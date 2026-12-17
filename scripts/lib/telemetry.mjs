// Pure data helpers for the public telemetry pipeline (no network, fully unit-tested).

/** Extension -> language for the byte count. Markup, styles, data and docs are deliberately not counted. */
export const EXT_LANG = {
  py: 'Python', ts: 'TypeScript', tsx: 'TypeScript', mts: 'TypeScript', cts: 'TypeScript',
  js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript',
  go: 'Go', java: 'Java', sql: 'SQL', sh: 'Shell', kt: 'Kotlin', rs: 'Rust', rb: 'Ruby', c: 'C', cpp: 'C++', cs: 'C#', swift: 'Swift',
};

/** Paths that are vendored, generated, built or lock files, never hand-written code. */
export const EXCLUDED_PATH = /(^|\/)(node_modules|\.next|dist|build|out|coverage|staticfiles|vendor|venv|\.venv|env|__pycache__|migrations|\.git|\.cache|\.turbo|site-packages)(\/|$)/;
export const EXCLUDED_FILE = /(\.min\.js|\.map|\.lock|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|\.d\.ts)$/;

export function languageOf(path) {
  if (EXCLUDED_PATH.test(path) || EXCLUDED_FILE.test(path)) return null;
  const m = /\.([A-Za-z0-9]+)$/.exec(path);
  return m ? EXT_LANG[m[1].toLowerCase()] ?? null : null;
}

/** Sum blob sizes per language for one repository tree; `prefix` limits a fork to the owner's own folder. */
export function bytesByLanguage(tree, { prefix } = {}) {
  const out = {};
  for (const node of tree ?? []) {
    if (!node || node.type !== 'blob' || typeof node.path !== 'string' || !Number.isFinite(node.size)) continue;
    if (prefix && !node.path.startsWith(prefix)) continue;
    const lang = languageOf(node.path);
    if (lang) out[lang] = (out[lang] ?? 0) + node.size;
  }
  return out;
}

export function mergeLanguageTotals(list) {
  const total = {};
  for (const m of list) for (const [k, v] of Object.entries(m)) total[k] = (total[k] ?? 0) + v;
  return Object.entries(total).map(([name, bytes]) => ({ name, bytes })).sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name));
}

/** Parse GitHub's public contribution calendar fragment (https://github.com/users/<u>/contributions). */
export function parseCalendarHtml(html) {
  if (typeof html !== 'string' || !html.includes('ContributionCalendar-day')) throw new Error('calendar markup not recognised');
  const cells = new Map();
  for (const m of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
    const tag = m[0];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    const level = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? NaN);
    if (id) cells.set(id, { date: m[1], level, count: null });
  }
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const c = cells.get(m[1]);
    if (!c) continue;
    const t = m[2].trim();
    if (/^No contributions/i.test(t)) c.count = 0;
    else {
      const n = /^([\d,]+)\s+contributions?\b/i.exec(t);
      if (n) c.count = Number(n[1].replace(/,/g, ''));
    }
  }
  const days = [...cells.values()]
    .filter((c) => c.count !== null && Number.isFinite(c.level))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((c) => [c.date, c.count, c.level]);
  if (days.length < 300) throw new Error(`calendar too short (${days.length} days)`);
  const totalMatch = /([\d,]+)\s*contributions?\s*in the last year/i.exec(html.replace(/\s+/g, ' '));
  const total = days.reduce((s, d) => s + d[1], 0);
  const stated = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : null;
  return { days, total, stated };
}

/** Days as [date, count, level]; returns streaks and rhythms computed only from the provided window. */
export function calendarStats(days, today) {
  const list = (days ?? []).filter((d) => d[0] <= today);
  let longest = 0, run = 0;
  for (const [, c] of list) { run = c > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  // current streak: may end today or yesterday (today can still be in progress)
  let current = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i][1] > 0) current++;
    else if (i === list.length - 1) continue;
    else break;
  }
  const weekday = [0, 0, 0, 0, 0, 0, 0]; // Mon..Sun
  const months = new Map();
  for (const [d, c] of list) {
    const wd = (new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7;
    weekday[wd] += c;
    const k = d.slice(0, 7);
    months.set(k, (months.get(k) ?? 0) + c);
  }
  const busiest = [...months.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] ?? null;
  return {
    total: list.reduce((s, d) => s + d[1], 0),
    activeDays: list.filter((d) => d[1] > 0).length,
    longest,
    current,
    weekday,
    busiestMonth: busiest && busiest[1] > 0 ? { month: busiest[0], count: busiest[1] } : null,
    from: list[0]?.[0] ?? null,
    to: list[list.length - 1]?.[0] ?? null,
  };
}

/** Level 0-4 when the source does not provide one (GraphQL fallback gives a level enum we map instead). */
export const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

/** Mascot state from public events, deterministic for a given date. */
export function mascotState(events, today) {
  const valid = (events ?? []).filter((e) => e && typeof e.type === 'string' && /^\d{4}-\d{2}-\d{2}/.test(e.createdAt ?? ''));
  const latest = valid.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  if (!latest) return { state: 'sleeping', reason: 'none', latest: null };
  const age = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${latest.createdAt.slice(0, 10)}T00:00:00Z`)) / 86400000);
  if (age > 14) return { state: 'sleeping', reason: 'quiet', latest, age };
  if (age > 2) return { state: 'stargaze', reason: 'between', latest, age };
  const byType = {
    PushEvent: 'coding', PullRequestEvent: 'inspect', PullRequestReviewEvent: 'inspect', PullRequestReviewCommentEvent: 'inspect',
    ReleaseEvent: 'celebrate', CreateEvent: latest.refType === 'repository' ? 'celebrate' : 'coding',
    IssuesEvent: 'reading', IssueCommentEvent: 'reading', DiscussionEvent: 'reading', DiscussionCommentEvent: 'reading', WatchEvent: 'stargaze', ForkEvent: 'reach', PublicEvent: 'celebrate',
  };
  return { state: byType[latest.type] ?? 'hello', reason: 'recent', latest, age };
}

export const isoDate = (d = new Date()) => d.toISOString().slice(0, 10);
