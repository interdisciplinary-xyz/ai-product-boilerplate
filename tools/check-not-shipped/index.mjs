#!/usr/bin/env node
// `pnpm check:not-shipped`, after `pnpm build`: the browser bundle holds
// neither the developer tools nor a secret's name.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { ROOT } from '../lib/root.mjs';
import { sourceFiles } from '../lib/source-files.mjs';

if (!existsSync(path.join(ROOT, '.next/BUILD_ID'))) {
  console.error('No production build. Run `pnpm build` first.');
  process.exit(2);
}
const MARKERS = [
  ...createRequire(import.meta.url)(
    '@interdisciplinary/devtools-bar/markers.json'
  ),
  'ANTHROPIC_API_KEY',
  'MONGODB_URI',
  'PAYLOAD_SECRET',
];
const files = sourceFiles(ROOT, '.next/static', /\.(js|css)$/);
if (files.length === 0) {
  console.error('The build has no browser files. This check proves nothing.');
  process.exit(2);
}
const leaks = files.flatMap((file) => {
  const text = readFileSync(path.join(ROOT, file), 'utf8');
  return MARKERS.filter((marker) => text.includes(marker)).map(
    (marker) => `${file} contains "${marker}"`
  );
});
if (leaks.length > 0) {
  console.error(leaks.join('\n'));
  process.exit(1);
}
console.log(`check:not-shipped: ${files.length} browser files, all clean.`);
