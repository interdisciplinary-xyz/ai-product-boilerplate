import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import { removeDomain } from '../domain/domain.mjs';

const OLD_SLUG = 'ai-product-boilerplate';
/** Where the slug names something the product owns. Docs keep the link back. */
const SLUG_FILES = [
  '.env.example',
  'e2e/support/environment.ts',
  'package.json',
  'src/config/product.ts',
];

const readme = (name) => `# ${name}

What it does, for whom, in one sentence. (Write this first.)

## Run it

You need the Node version in \`.nvmrc\`, pnpm, and MongoDB on port 27017.

\`\`\`sh
pnpm install
pnpm setup:env
pnpm dev
\`\`\`

The commands, the rules and the agents are in [AGENTS.md](AGENTS.md). The
reasons are in [docs](docs/engineering/architecture.md).

Built on [${OLD_SLUG}](https://github.com/interdisciplinary-xyz/${OLD_SLUG}).
`;

/**
 * Copies the boilerplate into a new folder under a new name. It copies what git
 * tracks, or would, so no secret, build or dependency comes along.
 */
export const createProduct = (root, target, { example, name, slug }) => {
  if (!/^[a-z][a-z0-9-]*[a-z0-9]$/.test(slug)) {
    throw new Error('The slug is lower-case letters, digits and dashes');
  }
  if (!name.trim() || /['"`\\\n$]/.test(name)) {
    throw new Error('The name has no quotes, backslashes or dollar signs');
  }
  if (existsSync(target) && readdirSync(target).length > 0) {
    throw new Error(`${target} is not empty`);
  }
  const relative = path.relative(root, target);
  if (!relative.startsWith('..') && !path.isAbsolute(relative)) {
    throw new Error('The new product goes outside this repository');
  }

  const files = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: root, encoding: 'utf8' }
  )
    .split('\0')
    .filter(
      (file) =>
        file &&
        existsSync(path.join(root, file)) &&
        // A product is not a template for the next one.
        !file.startsWith('tools/create-product/')
    );
  mkdirSync(target, { recursive: true });
  for (const file of files) {
    cpSync(path.join(root, file), path.join(target, file));
  }

  const edit = (file, change) => {
    const full = path.join(target, file);
    if (existsSync(full)) {
      writeFileSync(full, change(readFileSync(full, 'utf8')));
    }
  };
  for (const file of SLUG_FILES) {
    edit(file, (text) => text.replaceAll(OLD_SLUG, slug));
  }
  edit('src/config/product.ts', (text) =>
    text.replace(/name: '[^']*'/, `name: '${name}'`)
  );
  edit('package.json', (text) => {
    const json = { ...JSON.parse(text), description: name, version: '0.1.0' };
    delete json.scripts['create:product'];
    return `${JSON.stringify(json, null, 2)}\n`;
  });
  // It has no scope branch yet. The new-product skill says when to add one.
  edit('.github/dependabot.yml', (text) =>
    text.replace(/^ +(?:# The open scope|target-branch:).*\n/gm, '')
  );
  edit('README.md', () => readme(name));
  edit('.claude/skills/new-product/SKILL.md', (text) =>
    text.replace(
      /(## 1\. Create the copy\n)[\s\S]*?(?=\n## 2\.)/,
      '$1\nDone. This repository is the copy.\n'
    )
  );
  edit('.claude/skills/verify-change/SKILL.md', (text) =>
    text.replace(/^.*tools\/create-product.*\n\n/m, '')
  );
  if (!example) {
    removeDomain(target, 'briefs');
  }
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: target });
};
