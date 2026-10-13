import { readSource } from '../testing/source-files';

const MOBILE_QUERY = '(width < 768px)';
const DESKTOP_QUERY = '(width >= 768px)';

function matchesRange(query: string, viewportWidth: number): boolean {
  const [, operator, limit] = /\(width (<|>=) (\d+)px\)/.exec(query) ?? [];
  return operator === '<' ? viewportWidth < Number(limit) : viewportWidth >= Number(limit);
}

describe('typography breakpoints', () => {
  it('uses range syntax for the headline switch', () => {
    const css = readSource('src/styles/typography.css');
    expect(css).toContain(`@media ${DESKTOP_QUERY}`);
    expect(css).not.toMatch(/max-width|min-width|\(width <= /);
  });

  it.each([
    [767, true, false],
    [767.5, true, false],
    [768, false, true],
  ])('at %spx mobile=%s desktop=%s', (width, mobile, desktop) => {
    expect(matchesRange(MOBILE_QUERY, width)).toBe(mobile);
    expect(matchesRange(DESKTOP_QUERY, width)).toBe(desktop);
  });

  it('keeps the -mobile sizes in the base rules and desktop sizes behind the range query', () => {
    const css = readSource('src/styles/typography.css');
    const [base, desktop] = css.split(`@media ${DESKTOP_QUERY}`);
    expect(base).toContain('font-size: 1.625rem');
    expect(base).toContain('font-size: 2rem');
    expect(desktop).toContain('font-size: 2.25rem');
    expect(desktop).toContain('font-size: 3rem');
  });

  it('sizes text in rem with no fixed-height text containers', () => {
    const css = readSource('src/styles/typography.css');
    expect(css).not.toMatch(/font-size:\s*\d+px/);
    expect(css).not.toMatch(/(^|[^-])height:/);
  });
});

describe('viewport meta', () => {
  const html = readSource('src/index.html');

  it('allows zoom', () => {
    expect(html).toContain('name="viewport"');
    expect(html).not.toMatch(/user-scalable\s*=\s*no|maximum-scale/i);
  });

  it('declares the Ghana English language', () => {
    expect(html).toContain('<html lang="en-GH">');
  });
});
