import { TestBed } from '@angular/core/testing';
import { PendingLoginStorage } from './pending-login-storage';

const PENDING = { pendingToken: 'token-1', maskedPhone: '024 *** 4567' };

describe('PendingLoginStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it('keeps the pending login across a new instance', () => {
    TestBed.inject(PendingLoginStorage).save(PENDING);
    TestBed.resetTestingModule();
    expect(TestBed.inject(PendingLoginStorage).read()).toEqual(PENDING);
  });

  it('clears the pending login', () => {
    const storage = TestBed.inject(PendingLoginStorage);
    storage.save(PENDING);
    storage.clear();
    expect(storage.read()).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

  it('ignores malformed stored values', () => {
    sessionStorage.setItem('outfit.pending-login', '{"pendingToken":1}');
    expect(TestBed.inject(PendingLoginStorage).read()).toBeNull();
  });

  it('falls back to memory when sessionStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const storage = TestBed.inject(PendingLoginStorage);
    storage.save(PENDING);
    expect(storage.read()).toEqual(PENDING);
  });

  it('never stores anything but the token and masked phone', () => {
    TestBed.inject(PendingLoginStorage).save(PENDING);
    expect(Object.keys(JSON.parse(sessionStorage.getItem('outfit.pending-login')!))).toEqual([
      'pendingToken',
      'maskedPhone',
    ]);
  });
});
