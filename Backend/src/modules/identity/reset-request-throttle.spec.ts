import { loadConfig } from '../../shared/config/index.js';
import { ResetRequestThrottle } from './reset-request-throttle.js';

const ENV = {
  DATABASE_URL: 'postgresql://u:p@localhost:5433/db',
  SITE_URL: 'http://localhost:4200',
  NOTIFICATION_ADAPTER: 'stub',
  S3_ENDPOINT: 'http://localhost:9000',
  S3_BUCKET: 'b',
  S3_ACCESS_KEY: 'k',
  S3_SECRET_KEY: 's',
  RESET_REQUEST_RATE_LIMIT_ATTEMPTS: '2',
};

describe('ResetRequestThrottle', () => {
  const create = () => new ResetRequestThrottle({ values: loadConfig(ENV) } as never);

  it('counts one identifier however it is written, but not another', () => {
    const throttle = create();
    throttle.assertAllowed('0200000050');
    throttle.assertAllowed(' 0200000050 ');
    expect(() => throttle.assertAllowed('+233200000050')).toThrow(/Too many requests/);
    expect(() => throttle.assertAllowed('0200000051')).not.toThrow();
  });
});
