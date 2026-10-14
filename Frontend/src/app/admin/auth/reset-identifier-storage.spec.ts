import { TestBed } from '@angular/core/testing';
import { ResetIdentifierStorage } from './reset-identifier-storage';

describe('ResetIdentifierStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it('keeps the identifier across a new instance', () => {
    TestBed.inject(ResetIdentifierStorage).save('ama@example.com');
    TestBed.resetTestingModule();
    expect(TestBed.inject(ResetIdentifierStorage).read()).toBe('ama@example.com');
  });

  it('clears the identifier', () => {
    const storage = TestBed.inject(ResetIdentifierStorage);
    storage.save('ama@example.com');
    storage.clear();
    expect(storage.read()).toBe('');
    expect(sessionStorage.length).toBe(0);
  });

  it('falls back to memory when session storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const storage = TestBed.inject(ResetIdentifierStorage);
    storage.save('0241234567');
    expect(storage.read()).toBe('0241234567');
  });
});
