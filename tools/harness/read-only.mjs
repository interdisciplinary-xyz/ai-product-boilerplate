import { parseShell } from './shell-words.mjs';

const PROGRAMS = new Set(
  'basename cat cd comm cut date diff dirname du echo false file grep head jq ls nl pwd realpath rg stat tail test tr tree true uniq wc which'.split(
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
  'audit audit:domains audit:env check:not-shipped format:check gate lint outdated check:secrets check:unused test test:coverage test:tools typecheck why'.split(
    ' '
  )
);

const notListed = (command) => `\`${command}\` is not on the read-only list`;
const uses = (words, pattern) => words.some((word) => pattern.test(word));

/** Programs that can also write, and the forms of them that do not. */
const RULES = {
  gh: ([group, verb]) =>
    GH.has(`${group} ${verb}`) ? null : notListed(`gh ${group} ${verb}`),
  git: ([verb, ...rest]) => {
    if (!GIT.has(verb)) {
      return notListed(`git ${verb}`);
    }
    return uses(rest, /^(?:--output|--ext-diff|-O|--open-files)/)
      ? 'that git option writes a file or runs a program'
      : null;
  },
  pnpm: (rest) =>
    SCRIPTS.has(rest[0]) && !uses(rest, /^--?(?:fix|write|update|u)$/)
      ? null
      : notListed(`pnpm ${rest.join(' ')}`),
  sort: (rest) =>
    uses(rest, /^(?:-\w*o|--output)/) ? '`sort -o` writes a file' : null,
};

const wordsProblem = ([program, ...rest]) => {
  if (Object.hasOwn(RULES, program)) {
    return RULES[program](rest);
  }
  return PROGRAMS.has(program) ? null : notListed(program);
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
