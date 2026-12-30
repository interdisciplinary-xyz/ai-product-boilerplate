#!/usr/bin/env node
// pnpm create:domain <plural> [--single <name>]
// pnpm remove:domain <plural>
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';

import { ROOT } from '../lib/root.mjs';
import { createDomain, removeDomain } from './domain.mjs';

const run = (...args) =>
  execFileSync('pnpm', args, { cwd: ROOT, stdio: 'inherit' });

try {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { single: { type: 'string' } },
  });
  const [verb, plural] = positionals;
  if (!plural || !['create', 'remove'].includes(verb)) {
    throw new Error(
      'Usage: pnpm create:domain <plural> [--single <name>]\n       pnpm remove:domain <plural>'
    );
  }
  if (verb === 'create') {
    const files = createDomain(
      ROOT,
      plural,
      values.single ?? plural.replace(/s$/, '')
    );
    const code = files.filter((file) => /\.tsx?$/.test(file));
    // First: the lint rules read types, and the new collection has none yet.
    run('generate:types');
    run('exec', 'eslint', '--fix', ...code);
    run('exec', 'prettier', '--write', '--log-level', 'warn', ...files);
    console.log(
      `\n${plural} works: open /${plural}. Now give it real fields, then run \`pnpm gate\`.\nTranslate its name in src/messages/pl.json.`
    );
  } else {
    removeDomain(ROOT, plural);
    run('generate:types');
    console.log(
      `\nRemoved ${plural}. Its MongoDB collection, if there is one, was not touched.`
    );
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
