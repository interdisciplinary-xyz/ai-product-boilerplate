import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

import { auditDomains } from '../audit-domains/audit.mjs';
import { ROOT } from '../lib/root.mjs';
import { createDomain, removeDomain } from './domain.mjs';

const copy = mkdtempSync(path.join(tmpdir(), 'domain-'));
after(() => rmSync(copy, { recursive: true }));
cpSync(path.join(ROOT, 'src'), path.join(copy, 'src'), { recursive: true });

const read = (file) => readFileSync(path.join(copy, file), 'utf8');
const LISTED = [
  'src/payload.config.ts',
  'src/app/graphql/schema.ts',
  'src/config/navigation.ts',
  'src/domains/domains.json',
  'src/messages/en.json',
  'src/messages/pl.json',
];
// A name no product has, so this also passes in a product.
const PLURAL = 'zz-test-entries';

test('a new domain is registered, and removing it restores every file', () => {
  const before = LISTED.map(read);
  createDomain(copy, PLURAL, 'zz-test-entry');
  assert.deepEqual(auditDomains(copy), []);
  assert.match(read('src/payload.config.ts'), /ZzTestEntries,/);
  assert.match(read('src/config/navigation.ts'), /'zzTestEntries'/);
  assert.doesNotMatch(read(`src/app/[locale]/${PLURAL}/page.tsx`), /__/);
  assert.throws(() => createDomain(copy, PLURAL, 'x'), /exists/);

  removeDomain(copy, PLURAL);
  LISTED.forEach((file, index) => {
    // Not `assert.equal`: its diff of a whole file buries the file's name.
    assert.ok(read(file) === before[index], `${file} changed`);
  });
});

test('refuses a core domain, a bad name and an unclear singular', () => {
  assert.throws(() => removeDomain(copy, 'account'), /stays/);
  assert.throws(() => removeDomain(copy, '../src'), /There is no/);
  assert.throws(() => createDomain(copy, 'Bad Name', 'x'), /kebab-case/);
  assert.throws(() => createDomain(copy, 'news', 'news'), /singular/);
});
