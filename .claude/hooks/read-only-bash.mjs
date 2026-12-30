#!/usr/bin/env node
// PreToolUse (Bash), wired in the frontmatter of every read-only agent. The
// rule is tools/harness/read-only.mjs. It guards against accidents; it is not
// a sandbox. If it breaks it denies: a crashed hook would let the call through.
import { readFileSync } from 'node:fs';

const deny = (reason) =>
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `This agent is read-only: ${reason}. Report the change you want instead of making it.`,
      },
    })
  );

try {
  const { readOnlyProblem } = await import('../../tools/harness/read-only.mjs');
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const problem = readOnlyProblem(input.tool_input.command);
  if (problem) {
    deny(problem);
  }
} catch (error) {
  deny(`the hook failed (${error.message})`);
}
