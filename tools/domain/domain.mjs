import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { sourceFiles } from '../lib/source-files.mjs';

const TEMPLATE = fileURLToPath(new URL('./template', import.meta.url));
/** Every other domain stands on these. */
const CORE = ['account', 'shell', 'ui'];
const KEBAB = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

const pascal = (kebab) =>
  kebab.replace(/(^|-)(\w)/g, (_, __, letter) => letter.toUpperCase());
const words = (kebab) =>
  kebab.charAt(0).toUpperCase() + kebab.slice(1).replaceAll('-', ' ');
const screaming = (kebab) => kebab.toUpperCase().replaceAll('-', '_');
const camel = (kebab) => kebab.replace(/-(\w)/g, (_, c) => c.toUpperCase());

/** The four files that list every domain, and the line each one gets. */
const registrations = (plural) => [
  {
    file: 'src/payload.config.ts',
    importLine: `import { ${pascal(plural)} } from './payload/collections/${plural}/${plural}';`,
    item: `${pascal(plural)},`,
    marker: '// tools/domain: collections',
  },
  {
    file: 'src/app/graphql/schema.ts',
    importLine: `import { ${screaming(plural)}_GRAPHQL } from '@/domains/${plural}/server';`,
    item: `${screaming(plural)}_GRAPHQL,`,
    marker: '// tools/domain: graphql modules',
  },
  {
    file: 'src/config/navigation.ts',
    item: `{ href: '/${plural}', label: '${camel(plural)}' },`,
    marker: '// tools/domain: navigation',
  },
];

const MESSAGES = {
  en: (title) => ({
    create: 'Add',
    delete: 'Delete',
    deleteNamed: 'Delete {title}',
    empty: 'Nothing here yet. Add the first one above.',
    title,
    titleLabel: 'Title',
  }),
  pl: (title) => ({
    create: 'Dodaj',
    delete: 'Usuń',
    deleteNamed: 'Usuń {title}',
    empty: 'Jeszcze nic tu nie ma. Dodaj pierwszą pozycję powyżej.',
    title,
    titleLabel: 'Tytuł',
  }),
};

const editor = (root) => {
  const read = (file) => readFileSync(path.join(root, file), 'utf8');
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  };
  const editJson = (file, edit) => {
    const json = JSON.parse(read(file));
    edit(json);
    write(file, `${JSON.stringify(json, null, 2)}\n`);
  };
  return { editJson, read, write };
};

/** One domain per line, the way Prettier leaves it. */
const formatDomains = (domains) => {
  const lines = Object.entries(domains).map(([name, uses]) => {
    const names = uses.map((use) => `"${use}"`).join(', ');
    return `  "${name}": [${names}]`;
  });
  return `{\n${lines.join(',\n')}\n}\n`;
};

const sortKeys = (object) =>
  Object.fromEntries(
    Object.entries(object).sort(([a], [b]) => a.localeCompare(b))
  );

/**
 * Writes a working owner-scoped domain and registers it everywhere.
 * @returns {string[]} the files it wrote or changed
 */
export const createDomain = (root, plural, single) => {
  if (!KEBAB.test(plural) || !KEBAB.test(single)) {
    throw new Error('Names are kebab-case, like `invoices` or `time-entries`');
  }
  if (plural === single) {
    throw new Error('Pass a different singular: --single <name>');
  }
  if (existsSync(path.join(root, 'src/domains', plural))) {
    throw new Error(`src/domains/${plural} already exists`);
  }
  const { read, write } = editor(root);
  const messages = JSON.parse(read('src/messages/en.json'));
  if (messages[camel(plural)] || messages.nav[camel(plural)]) {
    throw new Error(`src/messages already uses the name "${camel(plural)}"`);
  }
  // Everything is checked before anything is written.
  for (const { file, marker } of registrations(plural)) {
    if (!read(file).includes(marker)) {
      throw new Error(`${file} has lost its "${marker}" line`);
    }
  }

  // `useTranslations` gets the camelCase name, everything else the kebab one.
  const fill = (text) =>
    text
      .replaceAll(
        "Translations('__plural__')",
        `Translations('${camel(plural)}')`
      )
      .replaceAll('__plural__', plural)
      .replaceAll('__single__', single)
      .replaceAll('__Plural__', pascal(plural))
      .replaceAll('__Single__', pascal(single))
      .replaceAll('__PLURAL__', screaming(plural))
      .replaceAll('__SINGLE__', screaming(single));

  const written = sourceFiles(TEMPLATE, '.', /\.tpl$/).map((file) => {
    const target = fill(file.replace(/\.tpl$/, ''));
    write(target, fill(readFileSync(path.join(TEMPLATE, file), 'utf8')));
    return target;
  });

  for (const { file, importLine, item, marker } of registrations(plural)) {
    const text = read(file).replace(
      new RegExp(`^( *)${marker}`, 'm'),
      (_, indent) => `${indent}${item}\n${indent}${marker}`
    );
    // ESLint sorts the imports afterwards.
    write(
      file,
      importLine ? text.replace(/^import /m, `${importLine}\nimport `) : text
    );
    written.push(file);
  }
  const domains = JSON.parse(read('src/domains/domains.json'));
  write(
    'src/domains/domains.json',
    formatDomains({ ...domains, [plural]: ['ui'] })
  );
  for (const [locale, messagesFor] of Object.entries(MESSAGES)) {
    const file = `src/messages/${locale}.json`;
    const json = JSON.parse(read(file));
    json.nav = sortKeys({ ...json.nav, [camel(plural)]: words(plural) });
    json[camel(plural)] = messagesFor(words(plural));
    write(file, `${JSON.stringify(sortKeys(json), null, 2)}\n`);
    written.push(file);
  }
  return [...written, 'src/domains/domains.json'];
};

/**
 * Deletes a domain, its collection, its pages and its registrations. It does
 * not touch the database.
 */
export const removeDomain = (root, plural) => {
  if (CORE.includes(plural)) {
    throw new Error(`${plural} is part of the base and stays`);
  }
  if (
    !KEBAB.test(plural) ||
    !existsSync(path.join(root, 'src/domains', plural))
  ) {
    throw new Error(`There is no src/domains/${plural}`);
  }
  const { editJson, read, write } = editor(root);
  const domains = JSON.parse(read('src/domains/domains.json'));
  const users = Object.keys(domains).filter((name) =>
    domains[name].includes(plural)
  );
  if (users.length > 0) {
    throw new Error(`${users.join(', ')} still imports ${plural}`);
  }
  for (const target of [
    `src/domains/${plural}`,
    `src/payload/collections/${plural}`,
    `src/app/[locale]/${plural}`,
    `e2e/${plural}.e2e.ts`,
  ]) {
    rmSync(path.join(root, target), { force: true, recursive: true });
  }
  for (const { file, importLine, item } of registrations(plural)) {
    const drop = new Set([importLine, item]);
    write(
      file,
      read(file)
        .split('\n')
        .filter((line) => !drop.has(line.trim()))
        .join('\n')
    );
  }
  delete domains[plural];
  write('src/domains/domains.json', formatDomains(domains));
  for (const locale of Object.keys(MESSAGES)) {
    editJson(`src/messages/${locale}.json`, (json) => {
      delete json[camel(plural)];
      delete json.nav[camel(plural)];
    });
  }
};
