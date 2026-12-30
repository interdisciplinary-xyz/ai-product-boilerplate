#!/usr/bin/env node
// `pnpm audit:domains`: the import rules of docs/engineering/architecture.md.
import { ROOT } from '../lib/root.mjs';
import { auditDomains } from './audit.mjs';

const problems = auditDomains(ROOT);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('audit:domains: no broken rule.');
