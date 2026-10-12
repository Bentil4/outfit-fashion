import { generateUuidV7 } from './uuid-v7.js';

const UUID_V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('generateUuidV7', () => {
  it('produces RFC 9562 version 7 identifiers', () => {
    expect(generateUuidV7()).toMatch(UUID_V7);
  });

  it('encodes the timestamp in the first 48 bits', () => {
    const uuid = generateUuidV7(0x018f_1234_5678);
    expect(uuid.replaceAll('-', '').slice(0, 12)).toBe('018f12345678');
  });

  it('sorts by creation time', () => {
    expect(generateUuidV7(1_000) < generateUuidV7(2_000)).toBe(true);
  });

  it('does not repeat within the same millisecond', () => {
    const ids = new Set(Array.from({ length: 1000 }, () => generateUuidV7(5)));
    expect(ids.size).toBe(1000);
  });
});
