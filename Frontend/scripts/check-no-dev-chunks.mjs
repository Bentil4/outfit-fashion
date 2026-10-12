import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const FORBIDDEN = ['__components', 'components-page'];

function listFiles(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

function findOffenders() {
  return listFiles(DIST).filter((path) => {
    const hasForbiddenName = FORBIDDEN.some((word) => path.includes(word));
    const isScript = /\.(m?js)$/.test(path);
    const hasForbiddenText =
      isScript && FORBIDDEN.some((w) => readFileSync(path, 'utf8').includes(w));
    return hasForbiddenName || hasForbiddenText;
  });
}

if (!existsSync(DIST)) {
  console.error('dist/ not found: run the production build first.');
  process.exit(1);
}
const offenders = findOffenders();
offenders.forEach((path) => console.error(`Dev-only code found in production dist: ${path}`));
if (offenders.length > 0) {
  process.exit(1);
}
console.log('No __components chunk in the production dist.');
