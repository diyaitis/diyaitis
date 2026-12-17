import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';
import { ROOT } from '../scripts/lib/svg.mjs';

const dir = resolve(ROOT, '.github/workflows');
const files = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f));

test('the three expected workflows exist', () => {
  assert.deepEqual(files.sort(), ['update-contributions.yml', 'update-telemetry.yml', 'validate-profile.yml']);
});

for (const f of files) {
  test(`${f}: valid YAML, least privilege, pinned actions, concurrency, timeouts`, () => {
    const text = readFileSync(resolve(dir, f), 'utf8');
    const wf = load(text);
    assert.equal(typeof wf.name, 'string');
    assert.deepEqual(wf.permissions, { contents: 'read' }, 'workflow-level permissions must be read-only');
    assert.ok(wf.concurrency?.group, 'concurrency group');
    for (const [name, job] of Object.entries(wf.jobs)) {
      assert.ok(job['timeout-minutes'] > 0 && job['timeout-minutes'] <= 30, `${name} timeout`);
      if (job.permissions) for (const [scope, level] of Object.entries(job.permissions)) assert.ok(scope === 'contents' && ['read', 'write'].includes(level), `${name}: ${scope}=${level}`);
      for (const step of job.steps) if (step.uses) assert.match(step.uses, /^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/, `${step.uses} must be pinned to a commit SHA`);
    }
    assert.doesNotMatch(text, /pull_request_target/, 'no pull_request_target');
    assert.doesNotMatch(text, /\$\{\{\s*github\.event\.(issue|pull_request|comment)/, 'no untrusted event text in run steps');
  });
}

test('the telemetry job commits only on change and cannot recurse', () => {
  const text = readFileSync(resolve(dir, 'update-telemetry.yml'), 'utf8');
  assert.match(text, /git diff --quiet -- assets\/generated assets\/static\/generated data\/telemetry\.json/);
  assert.match(text, /\[skip ci\]/);
  const wf = load(text);
  assert.deepEqual(Object.keys(wf.on).sort(), ['schedule', 'workflow_dispatch'], 'no push trigger');
});
