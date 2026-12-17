#!/usr/bin/env node
// Link checker for README.md and data/*.json.
//   node scripts/verify-links.mjs             local files and #anchors (offline, used in CI)
//   node scripts/verify-links.mjs --external  also requests every external URL
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './lib/svg.mjs';

export function collectReadmeLinks(md) {
  const links = [];
  for (const m of md.matchAll(/\b(src|srcset|href)="([^"]+)"/g)) links.push({ kind: m[1], url: m[2] });
  for (const m of md.matchAll(/\]\(([^)\s]+)\)/g)) links.push({ kind: 'md', url: m[1] });
  return links;
}

export function anchorsIn(md) {
  return new Set([...md.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
}

export function checkLocal(md, root = ROOT) {
  const errors = [];
  const anchors = anchorsIn(md);
  for (const { kind, url } of collectReadmeLinks(md)) {
    if (/^(https?:|mailto:)/.test(url)) continue;
    if (url.startsWith('#')) { if (!anchors.has(url.slice(1))) errors.push(`missing anchor ${url}`); continue; }
    const file = url.split('#')[0].split('?')[0];
    if (!existsSync(resolve(root, file))) errors.push(`missing file ${url} (${kind})`);
  }
  return errors;
}

async function checkExternal(urls) {
  const results = [];
  for (const url of urls) {
    let status = 'error', note = '';
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 20000);
      let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (link check)' } });
      if (res.status === 405 || res.status === 403 || res.status === 404) res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (link check)' } });
      clearTimeout(t);
      status = res.status;
      if (status === 999) note = 'LinkedIn blocks automated requests; check manually';
    } catch (err) { note = err.message; }
    results.push({ url, status, note });
  }
  return results;
}

if (process.argv[1]?.endsWith('verify-links.mjs')) {
  const md = readFileSync(resolve(ROOT, 'README.md'), 'utf8');
  const errors = checkLocal(md);
  const links = collectReadmeLinks(md);
  console.log(`README: ${links.length} references, ${anchorsIn(md).size} anchors`);
  for (const e of errors) console.log(`✗ ${e}`);
  let failed = errors.length;
  if (process.argv.includes('--external')) {
    const projects = JSON.parse(readFileSync(resolve(ROOT, 'data/projects.json'), 'utf8'));
    const fromData = [...projects.flagships, ...projects.lab].flatMap((p) => Object.values(p.links ?? {}));
    const external = [...new Set([...links.map((l) => l.url).filter((u) => /^https?:/.test(u)), ...fromData])].sort();
    const results = await checkExternal(external);
    for (const r of results) {
      const ok = typeof r.status === 'number' && r.status < 400;
      const soft = r.status === 999;
      console.log(`${ok ? '✓' : soft ? '~' : '✗'} ${r.status} ${r.url}${r.note ? `  (${r.note})` : ''}`);
      if (!ok && !soft) failed++;
    }
  }
  console.log(failed ? `${failed} link problem(s)` : 'all links resolved');
  process.exit(failed ? 1 : 0);
}
