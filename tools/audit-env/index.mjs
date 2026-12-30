#!/usr/bin/env node
// `pnpm audit:env`: .env.example and the code name the same variables.
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { ROOT } from '../lib/root.mjs';
import { sourceFiles } from '../lib/source-files.mjs';

/** Set by Node, Next, CI or the host. Nobody writes them by hand. */
const PLATFORM = new Set(['CI', 'NEXT_RUNTIME', 'NODE_ENV', 'VERCEL']);

const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');

const used = new Map();
const files = [
  ...sourceFiles(ROOT, 'src'),
  ...sourceFiles(ROOT, 'e2e'),
  'next.config.ts',
  'playwright.config.ts',
].filter((file) => !file.includes('.test.'));
for (const file of files) {
  const text = read(file);
  const names = [...text.matchAll(/process\.env\.([A-Z][A-Z0-9_]+)/g)];
  // The zod schema reads the whole environment by key.
  if (file === 'src/lib/env/env.ts') {
    names.push(...text.matchAll(/^ {2}([A-Z][A-Z0-9_]+):/gm));
  }
  for (const [, name] of names) {
    if (!PLATFORM.has(name)) {
      used.set(name, file);
    }
  }
}
// The Anthropic SDK reads it, not our code.
used.set('ANTHROPIC_API_KEY', '@anthropic-ai/sdk');

const documented = new Set(
  [...read('.env.example').matchAll(/^([A-Z][A-Z0-9_]+)=/gm)].map((m) => m[1])
);

const problems = [
  ...[...used]
    .filter(([name]) => !documented.has(name))
    .map(([name, file]) => `${name} (${file}) is not in .env.example`),
  ...[...documented]
    .filter((name) => !used.has(name))
    .map((name) => `${name} is in .env.example and nothing reads it`),
];
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(
  `audit:env: ${documented.size} variables, all documented and used.`
);
