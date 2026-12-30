import { readFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import { sourceFiles } from '../lib/source-files.mjs';

const DOMAIN = /^src\/domains\/([^/]+)\//;
/** Files that run only on the server. */
const SERVER_FILE =
  /^src\/domains\/[^/]+\/(?:(?:actions|data|graphql)\/|server\.ts$)/;
const COMPONENT = /^(src\/domains\/[^/]+\/components\/([^/]+))\/\2\.tsx$/;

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

const declarationProblems = (allowed, files) => {
  const present = new Set(
    files.flatMap((file) => DOMAIN.exec(file)?.[1] ?? [])
  );
  const hasEntry = (name) =>
    files.includes(`src/domains/${name}/index.ts`) ||
    files.includes(`src/domains/${name}/server.ts`);
  const cycle = findCycle(allowed);
  return [
    ...(cycle ? [`domains.json has a cycle: ${cycle.join(' → ')}`] : []),
    ...[...present]
      .filter((name) => !allowed[name])
      .map((name) => `src/domains/${name} is not declared in domains.json`),
    ...[...present]
      .filter((name) => !hasEntry(name))
      .map((name) => `src/domains/${name} has no index.ts or server.ts`),
    ...Object.keys(allowed)
      .filter((name) => !present.has(name))
      .map((name) => `domains.json declares ${name}, which does not exist`),
  ];
};

const importProblem = (allowed, file, specifier) => {
  const own = DOMAIN.exec(file)?.[1];
  const target = resolveImport(file, specifier);
  const domain = target && DOMAIN.exec(`${target}/`)?.[1];
  if (!domain) {
    return null;
  }
  if (domain === own) {
    return specifier.startsWith('@/')
      ? 'import its own domain by relative path'
      : null;
  }
  if (/^src\/(?:lib|payload|config|i18n)\//.test(file)) {
    return `shared code imports the domain ${domain}`;
  }
  if (!/^src\/domains\/[^/]+(?:\/server)?$/.test(target)) {
    return `reaches inside ${domain}; import @/domains/${domain} or /server`;
  }
  return own && !allowed[own]?.includes(domain)
    ? `${own} may not import ${domain}`
    : null;
};

const shapeProblems = (file, files, specifiers) => {
  const problems = [];
  if (
    SERVER_FILE.test(file) &&
    !specifiers.includes('server-only') &&
    !file.includes('.test.')
  ) {
    problems.push(`${file}: runs on the server, so it imports 'server-only'`);
  }
  const folder = COMPONENT.exec(file)?.[1];
  if (folder && !files.includes(`${folder}/index.ts`)) {
    problems.push(`${folder} has no index.ts`);
  }
  if (/^src\/domains\/[^/]+\/(?:components\/)?[^/]+\.tsx$/.test(file)) {
    problems.push(`${file}: a component lives in components/<name>/<name>.tsx`);
  }
  return problems;
};

/**
 * Every way the code under `root` breaks docs/engineering/architecture.md.
 * @param {string} root
 * @returns {string[]}
 */
export const auditDomains = (root) => {
  const allowed = JSON.parse(
    readFileSync(path.join(root, 'src/domains/domains.json'), 'utf8')
  );
  const files = sourceFiles(root, 'src', /\.(?:ts|tsx)$/);
  return [
    ...declarationProblems(allowed, files),
    ...files.flatMap((file) => {
      const text = readFileSync(path.join(root, file), 'utf8');
      const specifiers = ts
        .preProcessFile(text, true, true)
        .importedFiles.map(({ fileName }) => fileName);
      return [
        ...specifiers
          .map((specifier) => importProblem(allowed, file, specifier))
          .filter(Boolean)
          .map((problem) => `${file}: ${problem}`),
        ...shapeProblems(file, files, specifiers),
      ];
    }),
  ];
};
