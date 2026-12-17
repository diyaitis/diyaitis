// Builds every static (non-telemetry) SVG asset from the shared design system.
//   node scripts/generate-assets.mjs            -> all
//   node scripts/generate-assets.mjs hero cards -> selected groups
import { relative } from 'node:path';
import { ROOT } from './lib/svg.mjs';

const groups = {
  mascots: async () => (await import('./art/mascots.mjs')).buildMascots(),
  hero: async () => (await import('./art/hero.mjs')).buildHero(),
  chrome: async () => (await import('./art/chrome.mjs')).buildChrome(),
  about: async () => (await import('./art/about.mjs')).buildAbout(),
  cards: async () => (await import('./art/projects/index.mjs')).buildCards(),
  constellation: async () => (await import('./art/constellation.mjs')).buildConstellation(),
  atlas: async () => (await import('./art/atlas.mjs')).buildAtlas(),
  studio: async () => (await import('./art/studio.mjs')).buildStudio(),
  footer: async () => (await import('./art/footer.mjs')).buildFooter(),
  lab: async () => (await import('./art/lab.mjs')).buildLab(),
};

const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : Object.keys(groups);
for (const name of names) {
  if (!groups[name]) throw new Error(`Unknown asset group "${name}". Known: ${Object.keys(groups).join(', ')}`);
  const files = await groups[name]();
  for (const f of files) console.log(`  ${name.padEnd(12)} ${relative(ROOT, f).replace(/\\/g, '/')}`);
}
