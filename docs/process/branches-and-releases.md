# Branches and releases

```
feat/…  fix/…  chore/…  →  scope/vX.Y.Z  →  release/vX.Y.Z  →  main
hotfix/…                →  main
fix/…  (after the cut)  →  release/vX.Y.Z
```

- **scope** collects the work for a version.
- **release** is what gets tested. After the cut it takes only fixes.
- **main** is what runs in production.

`tools/harness/pr-base.mjs` holds the rule. A Claude Code hook applies it before
a pull request exists, and CI applies it after.

A new product can work straight on `main` until its first release. The rule only
speaks up when there is a pull request.

Commits follow Conventional Commits (`feat: …`, `fix: …`). A hook checks them.
The `release` skill has the steps for a version.
