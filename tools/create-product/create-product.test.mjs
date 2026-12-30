import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

import { auditDomains } from '../audit-domains/audit.mjs';
import { ROOT } from '../lib/root.mjs';
import { createProduct } from './create-product.mjs';

const scratch = mkdtempSync(path.join(tmpdir(), 'create-product-'));
after(() => rmSync(scratch, { recursive: true }));

const read = (root, file) => readFileSync(path.join(root, file), 'utf8');
const create = (folder, options) => {
  const target = path.join(scratch, folder);
  createProduct(ROOT, target, {
    example: true,
    name: 'My Shop',
    slug: 'my-shop',
    ...options,
  });
  return target;
};

test('renames the product and carries no secret or build', () => {
  const target = create('renamed');
  assert.match(read(target, 'src/config/product.ts'), /name: 'My Shop'/);
  assert.match(read(target, 'src/config/product.ts'), /slug: 'my-shop'/);
  assert.equal(JSON.parse(read(target, 'package.json')).name, 'my-shop');
  assert.match(read(target, '.env.example'), /27017\/my-shop$/m);
  assert.match(read(target, 'e2e/support/environment.ts'), /'my-shop-e2e'/);
  for (const absent of [
    '.env.local',
    '.next',
    'node_modules',
    'tools/create-product',
  ]) {
    assert.equal(existsSync(path.join(target, absent)), false, absent);
  }
});

test('without the example, nothing of it is left', () => {
  const target = create('bare', { example: false });
  for (const file of [
    'src/payload.config.ts',
    'src/app/graphql/schema.ts',
    'src/config/navigation.ts',
    'src/domains/domains.json',
  ]) {
    assert.doesNotMatch(read(target, file), /briefs/i, file);
  }
  assert.deepEqual(auditDomains(target), []);
});

test('refuses a full folder, a folder inside and a bad name', () => {
  const full = path.join(scratch, 'full');
  mkdirSync(full);
  writeFileSync(path.join(full, 'mine.txt'), 'keep');
  assert.throws(() => create('full'), /not empty/);
  assert.deepEqual(readdirSync(full), ['mine.txt']);
  const options = { example: true, name: 'X', slug: 'my-shop' };
  assert.throws(
    () => createProduct(ROOT, path.join(ROOT, 'inside'), options),
    /outside/
  );
  assert.throws(() => create('quote', { name: "It's" }), /quotes/);
});
