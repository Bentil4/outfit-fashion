import { PricePipe } from './price.pipe';

describe('PricePipe', () => {
  const pipe = new PricePipe();

  it.each([
    [42000, 'GH₵ 420'],
    [42050, 'GH₵ 420.50'],
    [0, 'GH₵ 0'],
    [5, 'GH₵ 0.05'],
    [1234500, 'GH₵ 12,345'],
    [50, 'GH₵ 0.50'],
    [Number.MAX_SAFE_INTEGER, 'GH₵ 90,071,992,547,409.91'],
  ])('formats %s pesewas as %s', (pesewas, expected) => {
    expect(pipe.transform(pesewas)).toBe(expected);
  });

  it('uses a plain space (U+0020) between the prefix and the amount', () => {
    const output = pipe.transform(42000);
    expect(output.charCodeAt(3)).toBe(0x20);
    expect(output.startsWith('GH₵ ')).toBe(true);
  });

  describe('invalid input', () => {
    let errorSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => errorSpy.mockRestore());

    it.each([
      ['negative', -1],
      ['non-integer', 10.5],
      ['null', null],
      ['undefined', undefined],
      ['NaN', Number.NaN],
      ['Infinity', Number.POSITIVE_INFINITY],
      ['string', '420'],
      ['negative zero', -0],
      ['above MAX_SAFE_INTEGER', Number.MAX_SAFE_INTEGER + 1],
    ])('renders nothing and logs a dev-mode error for %s', (_label, value) => {
      expect(pipe.transform(value)).toBe('');
      expect(errorSpy).toHaveBeenCalledTimes(1);
    });
  });
});
