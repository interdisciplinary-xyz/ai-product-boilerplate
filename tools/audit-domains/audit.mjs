import { readFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import { sourceFiles } from '../lib/source-files.mjs';

const DOMAIN = /^src\/domains\/([^/]+)\//;
/** Folders whose files run only on the server. */
const SERVER_FOLDER = /^src\/domains\/[^/]+\/(actions|data|graphql)\//;
const isTest = (file) => file.includes('.test.');

/** `@/x` and relative specifiers as a path from the root. Null for a package. */
const resolveImport = (file, specifier) => {
  if (specifier.startsWith('@/')) {
    return `src/${specifier.slice(2)}`;
  }
  return specifier.startsWith('.')
    ? path.posix.join(path.posix.dirname(file), specifier)
    : null;
};

const findCycle = (graph) => {
  const done = new Set();
  const visit = (node, trail) => {
    if (trail.includes(node)) {
      return [...trail.slice(trail.indexOf(node)), node];
    }
    if (done.has(node)) {
      return null;
    }
    for (const next of graph[node] ?? []) {
      const cycle = visit(next, [...trail, node]);
      if (cycle) {
        return cycle;
      }
    }
    done.add(node);
    return null;
  };
  for (const node of Object.keys(graph)) {
    const cycle = visit(node, []);
    if (cycle) {
      return cycle;
    }
  }
  return null;
};

/**
 * Every way the code under `root` breaks docs/engineering/architecture.md.
 * @param {string} root
 * @returns {string[]}
 */
export const auditDomains = (root) => {
  const problems = [];
  const allowed = JSON.parse(
    readFileSync(path.join(root, 'src/domains/domains.json'), 'utf8')
  );
  const cycle = findCycle(allowed);
  if (cycle) {
    problems.push(`domains.json has a cycle: ${cycle.join(' → ')}`);
  }

  const files = sourceFiles(root, 'src', /\.(ts|tsx)$/);
  const present = new Set(
    files.flatMap((file) => DOMAIN.exec(file)?.[1] ?? [])
  );
  for (const name of present) {
    if (!allowed[name]) {
      problems.push(`src/domains/${name} is not declared in domains.json`);
    }
    if (!files.includes(`src/domains/${name}/index.ts`)) {
      problems.push(`src/domains/${name} has no index.ts`);
    }
  }
  for (const name of Object.keys(allowed)) {
    if (!present.has(name)) {
      problems.push(`domains.json declares ${name}, which does not exist`);
    }
  }

  for (const file of files) {
    const text = readFileSync(path.join(root, file), 'utf8');
    const own = DOMAIN.exec(file)?.[1];
    const { importedFiles } = ts.preProcessFile(text, true, true);
    const specifiers = importedFiles.map(({ fileName }) => fileName);

    for (const specifier of specifiers) {
      const target = resolveImport(file, specifier);
      const domain = target && DOMAIN.exec(`${target}/`)?.[1];
      if (!domain || domain === own) {
        if (domain && specifier.startsWith('@/')) {
          problems.push(`${file}: import its own domain by relative path`);
        }
        continue;
      }
      if (/^src\/(lib|payload|config|i18n)\//.test(file)) {
        problems.push(`${file}: shared code imports the domain ${domain}`);
      } else if (!/^src\/domains\/[^/]+(\/server)?$/.test(target)) {
        problems.push(
          `${file}: reaches inside ${domain}; import @/domains/${domain} or /server`
        );
      } else if (own && !allowed[own]?.includes(domain)) {
        problems.push(`${file}: ${own} may not import ${domain}`);
      }
    }

    const isServerOnly = specifiers.includes('server-only');
    const mustBe =
      SERVER_FOLDER.test(file) ||
      /^src\/domains\/[^/]+\/server\.ts$/.test(file);
    if (mustBe && !isServerOnly && !isTest(file)) {
      problems.push(`${file}: runs on the server, so it imports 'server-only'`);
    }

    const component = /^(src\/domains\/[^/]+\/components\/([^/]+))\/\2\.tsx$/;
    const match = component.exec(file);
    if (match && !files.includes(`${match[1]}/index.ts`)) {
      problems.push(`${match[1]} has no index.ts`);
    }
    if (/^src\/domains\/[^/]+\/(components\/)?[^/]+\.tsx$/.test(file)) {
      problems.push(
        `${file}: a component lives in components/<name>/<name>.tsx`
      );
    }
  }
  return problems;
};
