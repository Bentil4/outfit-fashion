import { loadConfig } from '../../shared/config/index.js';
import { IdentityInputError } from './domain/identity-input-error.js';
import { PasswordService } from './password.service.js';

const ENV = {
  DATABASE_URL: 'postgresql://u:p@localhost:5433/db',
  SITE_URL: 'http://localhost:4200',
  NOTIFICATION_ADAPTER: 'stub',
  S3_ENDPOINT: 'http://localhost:9000',
  S3_BUCKET: 'b',
  S3_ACCESS_KEY: 'k',
  S3_SECRET_KEY: 's',
  PASSWORD_MIN_LENGTH: '12',
};

describe('PasswordService', () => {
  const service = new PasswordService({ values: loadConfig(ENV) } as never);

  it('rejects a password shorter than the configured minimum', () => {
    expect(() => service.hashNewPassword('short')).toThrow(IdentityInputError);
    expect(() => service.hashNewPassword('short')).toThrow(/at least 12 characters/);
  });

  it('hashes an acceptable password with argon2id and verifies it', async () => {
    const hash = await service.hashNewPassword('long enough password');
    expect(hash).toMatch(/^\$argon2id\$/);
    await expect(service.verify(hash, 'long enough password')).resolves.toBe(true);
    await expect(service.verify(hash, 'another password!!')).resolves.toBe(false);
  });

  it('reports a short password, a too long password and a reused password', async () => {
    const current = await service.hashNewPassword('long enough password');
    await expect(service.findViolation('short', current)).resolves.toBe('too_short');
    await expect(service.findViolation('x'.repeat(200), current)).resolves.toBe('too_long');
    await expect(service.findViolation('long enough password', current)).resolves.toBe(
      'same_as_current',
    );
    await expect(service.findViolation('a different password', current)).resolves.toBeNull();
    await expect(service.findViolation('a different password')).resolves.toBeNull();
  });
});
