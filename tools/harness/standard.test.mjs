// Agents, skills and docs that name things which do not exist send the next
// reader the wrong way. This keeps them true.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { ROOT } from '../lib/root.mjs';
import { sourceFiles } from '../lib/source-files.mjs';

const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const list = (dir) => readdirSync(path.join(ROOT, dir)).sort();

/** `name: value` and folded `name: >-` from the frontmatter. */
const frontmatter = (file) => {
  const block = /^---\n([\s\S]*?)\n---/.exec(read(file))?.[1] ?? '';
  const fields = {};
  for (const [, name, inline, folded] of block.matchAll(
    /^(\w+):(?: >-)?(?: (.*))?((?:\n {2}.*)*)/gm
  )) {
    fields[name] = inline || folded.trim().replace(/\s+/g, ' ');
  }
  return fields;
};

const agents = list('.claude/agents').map((file) => `.claude/agents/${file}`);
const skills = list('.claude/skills').map(
  (name) => `.claude/skills/${name}/SKILL.md`
);
const documents = [
  ...agents,
  ...skills,
  ...sourceFiles(ROOT, 'docs', /\.md$/),
  'AGENTS.md',
  'README.md',
];

test('every agent meets the standard', () => {
  for (const file of agents) {
    const { description, model, name, tools } = frontmatter(file);
    assert.equal(name, path.basename(file, '.md'), file);
    assert.ok(description && description.length <= 300, `${file}: description`);
    assert.ok(tools, `${file}: list its tools`);
    assert.ok(model, `${file}: name its model`);
    const text = read(file);
    assert.match(text, /Not verified/, file);
    if (!/\b(?:Edit|Write)\b/.test(tools) && /\bBash\b/.test(tools)) {
      assert.match(text, /read-only-bash\.mjs/, `${file}: needs the hook`);
    }
  }
});

test('every skill meets the standard', () => {
  for (const file of skills) {
    const { description, name } = frontmatter(file);
    assert.equal(name, path.basename(path.dirname(file)), file);
    assert.ok(description?.length > 60, `${file}: description`);
  }
});

test('every path that is named exists', () => {
  const roots = /^(?:\.claude|\.github|docs|e2e|scripts|src|tools)\//;
  for (const file of documents) {
    const text = read(file);
    const named = [...text.matchAll(/`([^`\s]+)`/g)].map((match) => match[1]);
    const missing = named.filter(
      (name) =>
        roots.test(name) &&
        !/[<>*]/.test(name) &&
        !existsSync(path.join(ROOT, name))
    );
    // `briefs` is the example, and a product may have removed it.
    assert.deepEqual(
      missing.filter((name) => !name.includes('briefs')),
      [],
      file
    );
    for (const [, target] of text.matchAll(/\]\((?!https?:|#)([^)#]+)/g)) {
      const full = path.join(ROOT, path.dirname(file), target);
      assert.ok(existsSync(full), `${file} links to ${target}`);
    }
  }
});

test('every pnpm command that is named exists', () => {
  const { scripts } = JSON.parse(read('package.json'));
  const builtIn = new Set(['add', 'audit', 'exec', 'install', 'outdated']);
  for (const file of documents) {
    const unknown = [...read(file).matchAll(/\bpnpm ([a-z][\w:-]*)/g)]
      .map((match) => match[1])
      .filter((name) => !scripts[name] && !builtIn.has(name));
    assert.deepEqual(unknown, [], file);
  }
});
