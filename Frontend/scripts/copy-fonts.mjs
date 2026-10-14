import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// Dependencies are hoisted to the repo root, which Angular asset paths cannot reach, so the
// permitted font files are copied into public/ (served at /fonts) after install.
const require = createRequire(import.meta.url);
const OUTPUT_DIRECTORY = join(import.meta.dirname, '..', 'public', 'fonts');

const FONT_FILES = [
  {
    packageName: '@fontsource/plus-jakarta-sans',
    pattern: /^plus-jakarta-sans-latin(-ext)?-(400|500|600|700)-normal\.woff2$/,
  },
  {
    packageName: '@fontsource/noto-sans',
    pattern: /^noto-sans-latin-ext-(400|500|600|700)-normal\.woff2$/,
  },
  {
    packageName: '@fontsource/playfair-display',
    pattern: /^playfair-display-latin-(600|700)-normal\.woff2$/,
  },
];

function packageFilesDirectory(packageName) {
  return join(dirname(require.resolve(`${packageName}/package.json`)), 'files');
}

function copyMatchingFiles({ packageName, pattern }) {
  const source = packageFilesDirectory(packageName);
  const names = readdirSync(source).filter((name) => pattern.test(name));
  names.forEach((name) => copyFileSync(join(source, name), join(OUTPUT_DIRECTORY, name)));
  return names.length;
}

if (!existsSync(OUTPUT_DIRECTORY)) {
  mkdirSync(OUTPUT_DIRECTORY, { recursive: true });
}
const copied = FONT_FILES.map(copyMatchingFiles).reduce((total, count) => total + count, 0);
process.stdout.write(`Copied ${copied} font files to public/fonts\n`);
