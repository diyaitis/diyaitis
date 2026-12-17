#!/usr/bin/env node
// Daily public telemetry: fetches ONLY public data, keeps the last known good value of every
// section in data/telemetry.json, and renders the generated SVGs from that file.
//
//   node scripts/generate-telemetry.mjs            fetch + render
//   node scripts/generate-telemetry.mjs --offline  render from data/telemetry.json only
//
// Sources
//   profile    GET /users/:user and /users/:user/repos (public repositories only)
//   languages  git trees of owned public repositories, bytes per language by file extension
//   calendar   https://github.com/users/:user/contributions (the public calendar anyone can see).
//              Fallback inside GitHub Actions only: GraphQL with the workflow's GITHUB_TOKEN, which
//              cannot see the owner's private contributions. A personal token is never used for
//              this, so private activity can't leak into the numbers.
//   events     GET /users/:user/events/public
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, writeAtomic, toStatic, staticPath } from './lib/svg.mjs';
import { bytesByLanguage, mergeLanguageTotals, parseCalendarHtml, isoDate, LEVELS } from './lib/telemetry.mjs';

const profile = JSON.parse(readFileSync(resolve(ROOT, 'data/profile.json'), 'utf8'));
const USER = profile.username;
const CFG = profile.telemetry;
const CACHE = resolve(ROOT, 'data/telemetry.json');
const TOKEN = process.env.GITHUB_TOKEN || '';
const IN_ACTIONS = process.env.GITHUB_ACTIONS === 'true';
const UA = 'profile-telemetry (+https://github.com/' + USER + '/' + USER + ')';

async function request(url, { headers = {}, method = 'GET', body, timeout = 20000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { method, body, headers: { 'User-Agent': UA, ...headers }, signal: ctrl.signal });
    if (res.status === 403 || res.status === 429) {
      const reset = res.headers.get('x-ratelimit-reset');
      throw new Error(`${url}: rate limited (HTTP ${res.status}${reset ? `, resets ${new Date(reset * 1000).toISOString()}` : ''})`);
    }
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(t);
  }
}

const api = async (path) => (await request(`https://api.github.com${path}`, {
  headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) },
})).json();

async function fetchProfile() {
  const user = await api(`/users/${USER}`);
  const repos = await api(`/users/${USER}/repos?type=owner&per_page=100&sort=full_name`);
  if (!Array.isArray(repos)) throw new Error('repos response is not a list');
  const pub = repos.filter((r) => !r.private);
  if (!Number.isFinite(user.public_repos)) throw new Error('profile response missing public_repos');
  return { publicRepos: user.public_repos, stars: pub.reduce((s, r) => s + (r.stargazers_count || 0), 0), repos: pub.map((r) => ({ name: r.name, fork: !!r.fork, branch: r.default_branch, archived: !!r.archived })) };
}

async function fetchLanguages(repos) {
  const per = [];
  const skipped = [];
  let truncated = [];
  for (const r of repos) {
    if (CFG.excludeRepos.includes(r.name)) { skipped.push(r.name); continue; }
    const prefix = CFG.forkPaths[r.name];
    if (r.fork && !prefix) { skipped.push(r.name); continue; }
    const tree = await api(`/repos/${USER}/${r.name}/git/trees/${encodeURIComponent(r.branch)}?recursive=1`);
    if (tree.truncated) truncated.push(r.name);
    per.push(bytesByLanguage(tree.tree, { prefix }));
  }
  const languages = mergeLanguageTotals(per);
  if (!languages.length) throw new Error('no languages found');
  return { repoCount: per.length, languages, skipped, truncated };
}

async function fetchCalendar() {
  try {
    const html = await (await request(`https://github.com/users/${USER}/contributions`, { headers: { Accept: 'text/html' } })).text();
    const cal = parseCalendarHtml(html);
    if (cal.stated !== null && cal.stated !== cal.total) console.warn(`calendar: stated total ${cal.stated} differs from summed days ${cal.total}; using the days`);
    return { source: 'public-calendar', days: cal.days };
  } catch (err) {
    if (!(IN_ACTIONS && TOKEN)) throw err;
    console.warn(`calendar HTML failed (${err.message}); trying GraphQL with the workflow token`);
    const q = 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}';
    const res = await request('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query: q, variables: { login: USER } }), headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' } });
    const json = await res.json();
    const weeks = json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    if (!Array.isArray(weeks)) throw new Error('GraphQL calendar missing');
    const days = weeks.flatMap((w) => w.contributionDays).map((d) => [d.date, d.contributionCount, LEVELS[d.contributionLevel] ?? 0]);
    return { source: 'graphql-workflow-token', days };
  }
}

async function fetchEvents() {
  const ev = await api(`/users/${USER}/events/public?per_page=50`);
  if (!Array.isArray(ev)) throw new Error('events response is not a list');
  const latest = ev
    .filter((e) => e.public !== false && e.repo?.name && e.type && e.created_at)
    .slice(0, 8)
    // Only the owner's own repositories are named; activity elsewhere is kept as a type and date.
    .map((e) => {
      const own = e.repo.name.toLowerCase().startsWith(`${USER.toLowerCase()}/`);
      return { type: e.type, own, repo: own ? e.repo.name : null, createdAt: e.created_at.slice(0, 10), ...(e.type === 'CreateEvent' ? { refType: e.payload?.ref_type ?? null } : {}) };
    });
  return { latest };
}

export const latestAsOf = (data) => Object.values(data.sections ?? {}).map((s) => s?.asOf).filter(Boolean).sort().pop() ?? null;

function loadCache(cachePath) {
  if (!existsSync(cachePath)) return { schema: 1, user: USER, sections: {} };
  try {
    const c = JSON.parse(readFileSync(cachePath, 'utf8'));
    if (c && typeof c === 'object' && c.sections) return c;
  } catch (err) {
    console.warn(`cache unreadable (${err.message}); starting fresh`);
  }
  return { schema: 1, user: USER, sections: {} };
}

export async function run({ offline = false, today = isoDate(), cachePath = CACHE, outDir = ROOT } = {}) {
  const data = loadCache(cachePath);
  data.user = USER;
  const report = {};
  if (!offline) {
    const attempt = async (name, fn) => {
      try {
        const value = await fn();
        data.sections[name] = { asOf: today, ...value };
        report[name] = 'fresh';
      } catch (err) {
        report[name] = data.sections[name] ? `kept last good (${data.sections[name].asOf}): ${err.message}` : `unavailable: ${err.message}`;
      }
    };
    await attempt('profile', fetchProfile);
    const repos = data.sections.profile?.repos ?? [];
    await attempt('languages', () => fetchLanguages(repos));
    await attempt('calendar', fetchCalendar);
    await attempt('events', fetchEvents);
  }
  // Online: the run date. Offline: the newest section date, so a re-render reproduces the last run.
  const asOf = offline ? latestAsOf(data) ?? today : today;
  const { renderObservatory, renderGarden, renderMascotStatus } = await import('./art/telemetry-art.mjs');
  // Render everything in memory first; only then write (atomic per file).
  const outputs = {
    'assets/generated/observatory.svg': renderObservatory(data, asOf),
    'assets/generated/garden.svg': renderGarden(data, asOf),
    'assets/generated/mascot-status.svg': renderMascotStatus(data, asOf).svg,
  };
  if (!offline) writeAtomic(cachePath, JSON.stringify(data, null, 1) + '\n');
  for (const [p, svg] of Object.entries(outputs)) {
    writeAtomic(resolve(outDir, p), svg);
    writeAtomic(resolve(outDir, staticPath(p)), toStatic(svg)); // reduced-motion twin used by the README
  }
  return { report, asOf, files: Object.keys(outputs) };
}

if (process.argv[1]?.endsWith('generate-telemetry.mjs')) {
  const offline = process.argv.includes('--offline');
  run({ offline }).then(({ report, asOf, files }) => {
    console.log(`telemetry as of ${asOf}`);
    for (const [k, v] of Object.entries(report)) console.log(`  ${k.padEnd(10)} ${v}`);
    for (const f of files) console.log(`  wrote ${f}`);
  }, (err) => { console.error(err); process.exit(1); });
}
