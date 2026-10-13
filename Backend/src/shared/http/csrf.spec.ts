import { isCsrfHeaderMissing } from './csrf.js';

describe('isCsrfHeaderMissing', () => {
  it.each(['POST', 'PUT', 'PATCH', 'DELETE'])('flags %s without the header', (method) => {
    expect(isCsrfHeaderMissing({ method, headers: {} })).toBe(true);
  });

  it.each(['POST', 'PUT', 'PATCH', 'DELETE'])('accepts %s with the header', (method) => {
    expect(isCsrfHeaderMissing({ method, headers: { 'x-requested-with': 'fetch' } })).toBe(false);
  });

  it.each(['GET', 'HEAD', 'OPTIONS'])('never requires the header for %s', (method) => {
    expect(isCsrfHeaderMissing({ method, headers: {} })).toBe(false);
  });
});
