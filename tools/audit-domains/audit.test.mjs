import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { ROOT } from '../lib/root.mjs';
import { auditDomains } from './audit.mjs';

const audit = (domains, files) => {
  const root = mkdtempSync(path.join(tmpdir(), 'audit-domains-'));
  try {
    const all = {
      'src/domains/domains.json': JSON.stringify(domains),
      ...Object.fromEntries(
        Object.keys(domains).map((name) => [`src/domains/${name}/index.ts`, ''])
      ),
      ...files,
    };
    for (const [file, text] of Object.entries(all)) {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), text);
    }
    return auditDomains(root);
  } finally {
    rmSync(root, { recursive: true });
  }
};

const DOMAINS = { shop: ['ui'], ui: [] };
const one = (problems, pattern) => {
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.match(problems[0], pattern);
};

test('this repository passes', () => {
  assert.deepEqual(auditDomains(ROOT), []);
});

test('a declared edge through the barrel is fine', () => {
  const file = "import { Button } from '@/domains/ui';";
  assert.deepEqual(audit(DOMAINS, { 'src/domains/shop/model/a.ts': file }), []);
});

test('catches an undeclared edge, also as a type or a dynamic import', () => {
  for (const code of [
    "import { x } from '@/domains/shop';",
    "import type { x } from '@/domains/shop';",
    "export const x = () => import('@/domains/shop');",
  ]) {
    one(audit(DOMAINS, { 'src/domains/ui/model/a.ts': code }), /ui may not/);
  }
});

test('catches reaching inside, by alias and by relative path', () => {
  for (const specifier of ['@/domains/ui/model/b', '../../ui/model/b']) {
    const code = `import { b } from '${specifier}';`;
    one(audit(DOMAINS, { 'src/domains/shop/model/a.ts': code }), /inside ui/);
  }
});

test('catches shared code that imports a domain', () => {
  const code = "import { x } from '@/domains/ui';";
  one(audit(DOMAINS, { 'src/lib/a/a.ts': code }), /shared code/);
});

test('catches a server file without server-only', () => {
  one(audit(DOMAINS, { 'src/domains/shop/actions/a.ts': '' }), /server-only/);
});

test('catches a cycle and an undeclared domain', () => {
  one(audit({ a: ['b'], b: ['a'] }, {}), /cycle: a → b → a/);
  one(audit(DOMAINS, { 'src/domains/new/index.ts': '' }), /not declared/);
});
