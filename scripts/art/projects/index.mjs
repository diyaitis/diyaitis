// Builds the flagship project cards. Each visualisation lives in its own module so the motion
// language can differ per project while the card framework keeps the layout consistent.
import { buildCard, projects } from '../card.mjs';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

export async function buildCards(only = process.env.CARDS?.split(',')) {
  const files = [];
  const list = projects.flagships;
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    if (only && !only.includes(p.id)) continue;
    const mod = resolve(here, `${p.id}.mjs`);
    if (!existsSync(mod)) throw new Error(`Missing visualisation module for ${p.id}`);
    const m = await import(`./${p.id}.mjs`);
    files.push(buildCard(p, i + 1, (ctx) => ({ ...m.default(ctx), alt: m.alt })));
  }
  return files;
}
