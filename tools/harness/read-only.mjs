import { parseShell } from './shell-words.mjs';

const PROGRAMS = new Set(
  'basename cat cd comm cut date diff dirname du echo false file grep head jq ls nl pwd realpath rg sort stat tail test tr tree true uniq wc which'.split(
    ' '
  )
);
const GIT = new Set(
  'blame cat-file describe diff grep log ls-files merge-base rev-parse shortlog show status'.split(
    ' '
  )
);
const GH = new Set([
  'issue list',
  'issue view',
  'pr checks',
  'pr diff',
  'pr list',
  'pr view',
  'run list',
  'run view',
]);
/** Checks that write nothing but caches and build output. */
const SCRIPTS = new Set(
  'audit audit:domains audit:env check:not-shipped format:check gate lint outdated test test:tools typecheck why'.split(
    ' '
  )
);

const wordsProblem = (words) => {
  const [program, ...rest] = words;
  const [first = '', second = ''] = rest;
  if (PROGRAMS.has(program)) {
    // `sort -o file` writes, the only such option among these.
    return program === 'sort' &&
      rest.some((word) => /^(-\w*o|--output)/.test(word))
      ? '`sort -o` writes a file'
      : null;
  }
  if (program === 'git') {
    if (!GIT.has(first)) {
      return `\`git ${first}\` is not on the read-only list`;
    }
    return rest.some((word) =>
      /^(--output|--ext-diff|-O|--open-files)/.test(word)
    )
      ? 'that git option writes a file or runs a program'
      : null;
  }
  if (program === 'gh') {
    return GH.has(`${first} ${second}`)
      ? null
      : `\`gh ${first} ${second}\` is not on the read-only list`;
  }
  if (program === 'pnpm') {
    const extra = rest.some((word) => /^--?(fix|write|update|u)$/.test(word));
    return SCRIPTS.has(first) && !extra
      ? null
      : `\`pnpm ${rest.join(' ')}\` is not on the read-only list`;
  }
  return `\`${program}\` is not on the read-only list`;
};

/**
 * Why a shell line is not read-only, or null when it is. An allowlist: a
 * command nobody thought about is refused.
 * @param {string} line
 * @returns {string | null}
 */
export const readOnlyProblem = (line) => {
  if (/`|<\(|>\(|\$\(/.test(line)) {
    return 'command substitution hides what runs; write the commands out';
  }
  const { assignments, commands, redirects } = parseShell(line);
  if (assignments.length > 0) {
    return 'setting a variable can change what a command does';
  }
  const write = redirects.find(
    ({ op, target }) => op.includes('>') && target !== '/dev/null'
  );
  if (write) {
    return `it writes to ${write.target}`;
  }
  for (const words of commands) {
    const problem = wordsProblem(words);
    if (problem) {
      return problem;
    }
  }
  return null;
};
