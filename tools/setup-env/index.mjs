#!/usr/bin/env node
// `pnpm setup:env`: writes .env.local from .env.example with a fresh secret.
// It never changes a file that is already there.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { ROOT } from '../lib/root.mjs';

const target = path.join(ROOT, '.env.local');
if (existsSync(target)) {
  console.log('.env.local is already there. Nothing changed.');
} else {
  const example = readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  writeFileSync(
    target,
    example.replace(
      /^PAYLOAD_SECRET=$/m,
      `PAYLOAD_SECRET=${randomBytes(32).toString('hex')}`
    ),
    { mode: 0o600 }
  );
  console.log('Wrote .env.local with a new PAYLOAD_SECRET.');
}
