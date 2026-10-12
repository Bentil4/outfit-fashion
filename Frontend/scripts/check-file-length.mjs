import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const MAX_CODE_LINES = 500;
const ROOTS = ['src', 'e2e', 'scripts'];
const EXTENSIONS = new Set(['.ts', '.html', '.css', '.mjs', '.js']);
const SKIPPED_DIRS = new Set(['node_modules', 'dist', '.angular', 'api-client']);
// Files already over the limit: they may shrink but never grow. Empty for the greenfield scaffold.
const LEGACY_EXCEPTIONS = {};

function listFiles(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) {
      return SKIPPED_DIRS.has(name) ? [] : listFiles(path);
    }
    return EXTENSIONS.has(extname(path)) ? [path] : [];
  });
}

function countCodeLines(path) {
  const withoutBlockComments = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const isCode = (line) => line.trim() !== '' && !line.trim().startsWith('//');
  return withoutBlockComments.split('\n').filter(isCode).length;
}

function findViolations() {
  return ROOTS.flatMap(listFiles)
    .map((path) => ({ path: relative('.', path), lines: countCodeLines(path) }))
    .filter(({ path, lines }) => lines > (LEGACY_EXCEPTIONS[path] ?? MAX_CODE_LINES));
}

const violations = findViolations();
violations.forEach(({ path, lines }) => console.error(`${path}: ${lines} code lines`));
if (violations.length > 0) {
  console.error(`File size check failed: limit is ${MAX_CODE_LINES} code lines.`);
  process.exit(1);
}
console.log(`File size check passed (limit ${MAX_CODE_LINES} code lines).`);
