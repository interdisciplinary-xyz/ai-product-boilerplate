import { readdirSync } from 'node:fs';
import path from 'node:path';

/** Every file under `dir`, relative to `root`, with `/` separators. */
export const sourceFiles = (root, dir, pattern = /\.(ts|tsx|mjs)$/) =>
  readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && pattern.test(entry.name))
    .map((entry) =>
      path
        .relative(root, path.join(entry.parentPath, entry.name))
        .split(path.sep)
        .join('/')
    )
    .sort();
