import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const SOURCE_ROOT = join(process.cwd(), 'src');
const SKIPPED_PATHS = ['api-client', join('shared', 'ui')];

export function readSource(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8');
}

export function listSourceFiles(extensions: string[], directory = SOURCE_ROOT): string[] {
  return readdirSync(directory).flatMap((name: string) => {
    const path = join(directory, name);
    if (SKIPPED_PATHS.some((skipped) => path.includes(skipped))) {
      return [];
    }
    if (statSync(path).isDirectory()) {
      return listSourceFiles(extensions, path);
    }
    return extensions.includes(extname(path)) ? [relative(process.cwd(), path)] : [];
  });
}

export function readTokens(): Record<string, string> {
  const css = readSource('src/styles/tokens.css');
  const entries = [...css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/g)];
  return Object.fromEntries(entries.map(([, name, value]) => [name, value]));
}
