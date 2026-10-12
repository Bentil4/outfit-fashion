import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const MAX_CODE_LINES = 500;
const ROOTS = ['src', 'test', 'scripts', 'cli', 'prisma'];
const EXTENSIONS = new Set(['.ts', '.js', '.mjs']);
const SKIPPED_DIRECTORIES = new Set(['node_modules', 'dist', 'generated']);
const LEGACY_EXCEPTIONS = new Set([]);

function listSourceFiles(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      return SKIPPED_DIRECTORIES.has(entry) ? [] : listSourceFiles(path);
    }
    return EXTENSIONS.has(extname(path)) ? [path] : [];
  });
}

function countCodeLines(path) {
  let insideBlockComment = false;
  let count = 0;
  for (const rawLine of readFileSync(path, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (insideBlockComment) {
      insideBlockComment = !line.includes('*/');
    } else if (line.startsWith('/*')) {
      insideBlockComment = !line.includes('*/');
    } else if (line !== '' && !line.startsWith('//')) {
      count += 1;
    }
  }
  return count;
}

const offenders = ROOTS.flatMap((root) => {
  try {
    return listSourceFiles(root);
  } catch {
    return [];
  }
})
  .filter((path) => !LEGACY_EXCEPTIONS.has(path))
  .map((path) => ({ path, lines: countCodeLines(path) }))
  .filter(({ lines }) => lines > MAX_CODE_LINES);

for (const { path, lines } of offenders) {
  console.error(`${path}: ${lines} code lines (max ${MAX_CODE_LINES})`);
}
process.exit(offenders.length === 0 ? 0 : 1);
