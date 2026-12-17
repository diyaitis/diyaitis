#!/usr/bin/env node
// Re-renders Lumi's status card from the cached public events in data/telemetry.json (no network).
// The state mapping lives in scripts/lib/telemetry.mjs (mascotState) and is unit-tested.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, writeAtomic } from './lib/svg.mjs';
import { renderMascotStatus } from './art/telemetry-art.mjs';
import { isoDate } from './lib/telemetry.mjs';

const data = JSON.parse(readFileSync(resolve(ROOT, 'data/telemetry.json'), 'utf8'));
const asOf = Object.values(data.sections ?? {}).map((s) => s?.asOf).filter(Boolean).sort().pop() ?? isoDate();
const { svg, state } = renderMascotStatus(data, asOf);
writeAtomic(resolve(ROOT, 'assets/generated/mascot-status.svg'), svg);
console.log(`Lumi state: ${state.state} (${state.reason}${state.latest ? `, latest ${state.latest.type} ${state.latest.createdAt}` : ''})`);
