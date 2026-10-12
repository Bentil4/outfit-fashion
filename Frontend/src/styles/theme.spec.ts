import { listSourceFiles, readSource, readTokens } from '../testing/source-files';

describe('theme tokens', () => {
  const tokens = readTokens();

  it('defines the DESIGN.md colour tokens as light-theme variables only', () => {
    expect(tokens['primary']).toBe('#994522');
    expect(tokens['primary-hover']).toBe('#7b2f0d');
    expect(tokens['secondary']).toBe('#7f5700');
    expect(tokens['tertiary']).toBe('#2c6947');
    expect(tokens['error']).toBe('#ba1a1a');
    expect(tokens['background']).toBe('#fff8f5');
    expect(tokens['on-surface']).toBe('#1f1b18');
    expect(tokens['outline']).toBe('#88726b');
    expect(tokens['outline-variant']).toBe('#dbc1b8');
    expect(tokens['focus-ring']).toBe('#994522');
    expect(tokens['focus-ring-on-dark']).toBe('#ffb59a');
    expect(tokens['scrim']).toBe('#1e1a17');
    expect(tokens['tertiary-container']).toBe('#46835e');
    expect(readSource('src/styles/tokens.css')).not.toMatch(/\.dark|prefers-color-scheme/);
  });

  it('never uses outline or outline-variant as a text colour', () => {
    const textColourUses = /text-outline|(^|[^-])color:\s*var\(--outline/;
    const offenders = listSourceFiles(['.html', '.ts', '.css'])
      .filter((path) => !path.endsWith('theme.spec.ts'))
      .filter((path) => textColourUses.test(readSource(path)));
    expect(offenders).toEqual([]);
  });

  it('keeps tertiary-container unused and primary-container off small text', () => {
    const offenders = listSourceFiles(['.html', '.ts'])
      .filter((path) => !path.endsWith('.spec.ts'))
      .filter((path) =>
        /tertiary-container|text-\S+[^>]*bg-primary-container/.test(readSource(path)),
      );
    expect(offenders).toEqual([]);
  });

  it('defines only the single Layer-2 shadow and no gradients', () => {
    const css = ['tokens', 'base', 'typography']
      .map((n) => readSource(`src/styles/${n}.css`))
      .join('');
    expect(css).not.toMatch(/gradient/);
    expect(css.match(/--shadow-[a-z0-9-]+:\s*[^i;]/g)).toBeTruthy();
    expect(css).toContain('--shadow-*: initial');
  });

  it('loads only the permitted fonts and weights with font-display swap', () => {
    const css = readSource('src/styles/fonts.css');
    const faces = [...css.matchAll(/@font-face\s*{[^}]*}/g)].map(([face]) => face);
    const webFaces = faces.filter((face) => face.includes('url('));
    expect(webFaces.every((face) => face.includes('font-display: swap'))).toBe(true);
    const family = (face: string) => /font-family: '([^']+)'/.exec(face)?.[1];
    const weight = (face: string) => /font-weight: (\d+)/.exec(face)?.[1];
    const pairs = new Set(webFaces.map((face) => `${family(face)} ${weight(face)}`));
    expect([...pairs].sort()).toEqual([
      'Noto Sans 400',
      'Noto Sans 500',
      'Noto Sans 600',
      'Noto Sans 700',
      'Playfair Display 600',
      'Playfair Display 700',
      'Plus Jakarta Sans 400',
      'Plus Jakarta Sans 500',
      'Plus Jakarta Sans 600',
      'Plus Jakarta Sans 700',
    ]);
  });

  it('covers the cedi sign through the latin-ext face', () => {
    expect(readSource('src/styles/fonts.css')).toMatch(/unicode-range: U\+20B5/);
  });

  it('limits the Noto Sans fallback to the four Ghanaian letters', () => {
    const css = readSource('src/styles/fonts.css');
    const noto = [...css.matchAll(/@font-face\s*{[^}]*Noto Sans[^}]*}/g)].map(([face]) => face);
    expect(noto).toHaveLength(4);
    noto.forEach((face) => expect(face).toContain('unicode-range: U+0186, U+0190, U+0254, U+025B'));
  });
});
