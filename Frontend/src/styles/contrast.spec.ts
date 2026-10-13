import { blendOver, contrastRatio, hexToRgb } from '../testing/contrast';
import { readTokens } from '../testing/source-files';

interface ColourPair {
  readonly name: string;
  readonly foreground: string;
  readonly background: string;
  readonly minimum: number;
}

const TEXT = 4.5;
const BOUNDARY = 3;

// Every text and UI-boundary pair the base components use. Mirrors docs/contrast-table.md.
const PAIRS: readonly ColourPair[] = [
  { name: 'body text', foreground: 'on-surface', background: 'background', minimum: TEXT },
  {
    name: 'secondary text',
    foreground: 'on-surface-variant',
    background: 'background',
    minimum: TEXT,
  },
  {
    name: 'secondary text on high',
    foreground: 'on-surface-variant',
    background: 'surface-container-high',
    minimum: TEXT,
  },
  { name: 'link on cream', foreground: 'primary', background: 'background', minimum: TEXT },
  { name: 'primary button', foreground: 'on-primary', background: 'primary', minimum: TEXT },
  {
    name: 'primary button hover',
    foreground: 'on-primary',
    background: 'primary-hover',
    minimum: TEXT,
  },
  { name: 'WhatsApp button', foreground: 'on-tertiary', background: 'tertiary', minimum: TEXT },
  {
    name: 'WhatsApp button hover',
    foreground: 'on-tertiary',
    background: 'on-tertiary-fixed-variant',
    minimum: TEXT,
  },
  { name: 'destructive button', foreground: 'on-error', background: 'error', minimum: TEXT },
  {
    name: 'destructive button hover',
    foreground: 'on-error',
    background: 'on-error-container',
    minimum: TEXT,
  },
  {
    name: 'secondary button on cream',
    foreground: 'on-surface',
    background: 'background',
    minimum: TEXT,
  },
  {
    name: 'secondary button hover',
    foreground: 'on-surface',
    background: 'surface-container',
    minimum: TEXT,
  },
  {
    name: 'error banner',
    foreground: 'on-error-container',
    background: 'error-container',
    minimum: TEXT,
  },
  {
    name: 'notice banner',
    foreground: 'on-secondary-fixed',
    background: 'secondary-fixed',
    minimum: TEXT,
  },
  { name: 'inline error text', foreground: 'error', background: 'background', minimum: TEXT },
  {
    name: 'inline error text on white',
    foreground: 'error',
    background: 'surface-container-lowest',
    minimum: TEXT,
  },
  {
    name: 'input text',
    foreground: 'on-surface',
    background: 'surface-container-lowest',
    minimum: TEXT,
  },
  {
    name: 'placeholder and hint on white',
    foreground: 'on-surface-variant',
    background: 'surface-container-lowest',
    minimum: TEXT,
  },
  {
    name: 'money prefix',
    foreground: 'on-surface',
    background: 'surface-container-low',
    minimum: TEXT,
  },
  { name: 'tooltip', foreground: 'background', background: 'on-surface', minimum: TEXT },
  {
    name: 'input border on white',
    foreground: 'outline',
    background: 'surface-container-lowest',
    minimum: BOUNDARY,
  },
  {
    name: 'input border on cream',
    foreground: 'outline',
    background: 'background',
    minimum: BOUNDARY,
  },
  {
    name: 'focus ring on cream',
    foreground: 'focus-ring',
    background: 'background',
    minimum: BOUNDARY,
  },
  {
    name: 'focus ring on dark',
    foreground: 'focus-ring-on-dark',
    background: 'inverse-surface',
    minimum: BOUNDARY,
  },
];

describe('contrast of the colour pairs used by the base components', () => {
  const tokens = readTokens();
  const ratio = (foreground: string, background: string) =>
    contrastRatio(hexToRgb(tokens[foreground]), hexToRgb(tokens[background]));

  PAIRS.forEach(({ name, foreground, background, minimum }) => {
    it(`${name} meets ${minimum}:1`, () => {
      expect(ratio(foreground, background)).toBeGreaterThanOrEqual(minimum);
    });
  });

  it('matches the DESIGN.md published ratios', () => {
    expect(ratio('on-primary', 'primary')).toBeCloseTo(6.5, 1);
    expect(ratio('on-tertiary', 'tertiary')).toBeCloseTo(6.52, 1);
    expect(ratio('on-error-container', 'error-container')).toBeCloseTo(7.24, 1);
  });

  it('keeps outline-variant decorative: it fails 3:1 against the page', () => {
    expect(ratio('outline-variant', 'background')).toBeLessThan(BOUNDARY);
  });

  it('keeps the tertiary-container fill barred from text (below 4.5:1)', () => {
    expect(ratio('on-tertiary', 'tertiary-container')).toBeLessThan(TEXT);
  });
});

describe('contrast over composed component states', () => {
  const tokens = readTokens();
  const rgb = (name: string) => hexToRgb(tokens[name]);
  const DISABLED_OPACITY = 0.6;

  it('disabled primary button composed at 60% opacity is recorded, and its reason text passes', () => {
    const page = rgb('background');
    const label = blendOver(rgb('on-primary'), page, DISABLED_OPACITY);
    const fill = blendOver(rgb('primary'), page, DISABLED_OPACITY);
    const composed = contrastRatio(label, fill);
    expect(composed).toBeGreaterThan(2.5);
    expect(contrastRatio(rgb('on-surface-variant'), page)).toBeGreaterThanOrEqual(TEXT);
  });

  it('disabled WhatsApp button composed at 60% opacity keeps its label legible', () => {
    const page = rgb('background');
    const label = blendOver(rgb('on-tertiary'), page, DISABLED_OPACITY);
    const fill = blendOver(rgb('tertiary'), page, DISABLED_OPACITY);
    expect(contrastRatio(label, fill)).toBeGreaterThan(2.5);
  });

  it('placeholder text sits on the white input fill at 4.5:1 or better', () => {
    const composed = contrastRatio(rgb('on-surface-variant'), rgb('surface-container-lowest'));
    expect(composed).toBeGreaterThanOrEqual(TEXT);
  });

  it('error banner text and its 4px border both pass on the cream page', () => {
    expect(contrastRatio(rgb('on-error-container'), rgb('error-container'))).toBeGreaterThanOrEqual(
      TEXT,
    );
    expect(contrastRatio(rgb('error'), rgb('background'))).toBeGreaterThanOrEqual(BOUNDARY);
  });

  it('WhatsApp button fill is distinguishable from the page for its boundary', () => {
    expect(contrastRatio(rgb('tertiary'), rgb('background'))).toBeGreaterThanOrEqual(BOUNDARY);
  });
});
