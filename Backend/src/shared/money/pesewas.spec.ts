import {
  addPesewas,
  assertPesewas,
  cediToPesewas,
  multiplyPesewas,
  roundCedi,
  subtractPesewas,
} from './pesewas.js';

describe('roundCedi', () => {
  it.each([
    [0, 0],
    [1, 0],
    [49, 0],
    [50, 100],
    [99, 100],
    [100, 100],
    [149, 100],
    [150, 200],
    [445, 400],
    [450, 500],
    [12_349, 12_300],
    [12_350, 12_400],
  ])('rounds %i pesewas half up to %i', (input, expected) => {
    expect(roundCedi(input)).toBe(expected);
  });

  it('rejects negative and non-integer amounts', () => {
    expect(() => roundCedi(-1)).toThrow(RangeError);
    expect(() => roundCedi(10.5)).toThrow(RangeError);
  });
});

describe('integer pesewas helpers', () => {
  it('adds, subtracts and multiplies integers', () => {
    expect(addPesewas(100, 250, 5)).toBe(355);
    expect(subtractPesewas(500, 125)).toBe(375);
    expect(multiplyPesewas(1999, 3)).toBe(5997);
    expect(cediToPesewas(45)).toBe(4500);
  });

  it.each([0.1, Number.NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])('rejects %s', (value) => {
    expect(() => assertPesewas(value)).toThrow(RangeError);
  });

  it('rejects fractional quantities', () => {
    expect(() => multiplyPesewas(100, 1.5)).toThrow(RangeError);
  });
});
