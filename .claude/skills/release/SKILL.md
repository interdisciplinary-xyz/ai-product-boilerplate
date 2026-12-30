---
name: release
description: Cut a version, covering the scope and release branches, the full check, the changelog, the tag and the deployment. Use when asked to release, ship a version or make a hotfix.
---

# Release

`docs/process/branches-and-releases.md` has the branches. The person merges into
`main` and pushes the tag, unless they tell you to.

1. On `scope/vX.Y.Z`: is every planned pull request merged? Is the tree clean?
2. Set `version` in `package.json`.
3. Run `pnpm gate`, `pnpm test:coverage`, `pnpm build`, `pnpm check:not-shipped`, `pnpm test:e2e`.
4. Ask the security-auditor when auth, access or an endpoint changed.
5. Write the release notes from `git log`: what a person can do now that they
   could not, then what changed underneath, then what an operator must do.
6. Open the pull request into `release/vX.Y.Z`, and from there into `main`.
7. After the merge: tag, deploy, open `/health`, sign in, use the main feature
   once.
8. Cut the next `scope/vX.Y.Z` from `main`, and point `target-branch` in
   `.github/dependabot.yml` at it.

**An operator must act** when a collection gained a `unique` field or an index
(boot once with `PAYLOAD_ENSURE_INDEXES=true`), or a variable was added. Put it
at the top of the notes.

**Hotfix:** branch `hotfix/<name>` from `main`, one fix with its test, straight
back into `main`, then merge `main` into the open scope.
