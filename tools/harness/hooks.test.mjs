import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';

import { ROOT } from '../lib/root.mjs';
import { prBaseProblem } from './pr-base.mjs';
import { readOnlyProblem } from './read-only.mjs';

const hook = (name, input) =>
  spawnSync(process.execPath, [path.join(ROOT, '.claude/hooks', name)], {
    cwd: ROOT,
    encoding: 'utf8',
    input,
  }).stdout;
const command = (text) =>
  JSON.stringify({ cwd: ROOT, tool_input: { command: text } });

test('branches go feature → scope → release → main', () => {
  for (const [head, base] of [
    ['feat/x', 'scope/v0.2.0'],
    ['scope/v0.2.0', 'release/v0.2.0'],
    ['release/v0.2.0', 'main'],
    ['hotfix/x', 'main'],
    ['fix/x', 'release/v0.2.0'],
  ]) {
    assert.equal(prBaseProblem(head, base), null, `${head} → ${base}`);
  }
  for (const [head, base] of [
    ['feat/x', 'main'],
    ['scope/v0.2.0', 'main'],
    ['scope/v0.2.0', 'release/v0.3.0'],
    ['feat/x', 'release/v0.2.0'],
  ]) {
    assert.notEqual(prBaseProblem(head, base), null, `${head} → ${base}`);
  }
});

test('the pr-base hook stops a wrong pull request and nothing else', () => {
  const wrong = 'cd . && gh pr create --head feat/x --base main --title t';
  assert.match(hook('pr-base.mjs', command(wrong)), /"deny"/);
  const right = 'gh pr create --head feat/x --base scope/v0.2.0 --title t';
  assert.equal(hook('pr-base.mjs', command(right)), '');
  assert.equal(hook('pr-base.mjs', command('git status')), '');
});

test('read-only lets an agent look and run checks', () => {
  for (const line of [
    'git diff main...HEAD | head -50',
    'rg -n "owner" src && cat package.json 2>/dev/null',
    'pnpm lint',
    'pnpm gate 2>&1 | tail -20',
    'gh pr view 3',
  ]) {
    assert.equal(readOnlyProblem(line), null, line);
  }
});

test('read-only refuses writes, however they are wrapped', () => {
  for (const line of [
    'rm -rf src',
    'echo x > src/a.ts',
    'git commit -m x',
    'git diff --output=a.txt',
    'git status; git push',
    "bash -c 'rm a'",
    'echo $(rm a)',
    'cat a | xargs rm',
    'env FOO=1 rm a',
    'node -e "1"',
    'pnpm add x',
    'pnpm lint --fix',
    'sort -o a b',
    'find . -delete',
  ]) {
    assert.notEqual(readOnlyProblem(line), null, line);
  }
});

test('the read-only hook denies when it cannot read its input', () => {
  assert.match(hook('read-only-bash.mjs', 'not json'), /"deny"/);
  assert.match(hook('read-only-bash.mjs', command('rm a')), /"deny"/);
  assert.equal(hook('read-only-bash.mjs', command('git log -3')), '');
});
