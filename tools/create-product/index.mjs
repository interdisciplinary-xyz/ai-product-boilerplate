#!/usr/bin/env node
// pnpm create:product <folder> --name "My Product" [--slug my-product] [--without-example]
import path from 'node:path';
import { parseArgs } from 'node:util';

import { ROOT } from '../lib/root.mjs';
import { createProduct } from './create-product.mjs';

try {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      name: { type: 'string' },
      slug: { type: 'string' },
      'without-example': { default: false, type: 'boolean' },
    },
  });
  const [folder] = positionals;
  if (!folder || !values.name) {
    throw new Error(
      'Usage: pnpm create:product <folder> --name "My Product" [--slug my-product] [--without-example]'
    );
  }
  const target = path.resolve(folder);
  const example = !values['without-example'];
  createProduct(ROOT, target, {
    example,
    name: values.name,
    slug: values.slug ?? path.basename(target),
  });
  console.log(`Created ${target}. Next:

  cd ${target}
  pnpm install
  pnpm setup:env${example ? '' : '\n  pnpm generate:types'}
  pnpm gate
  pnpm dev

Then ask Claude Code to use the new-product skill: it finishes the name, the
words and the first domain with you.`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
