import { safeRedirectTarget } from './safe-redirect';

describe('safeRedirectTarget', () => {
  it.each(['/admin', '/admin/orders', '/admin/orders?page=2', '/admin/products#top'])(
    'accepts the admin path %s',
    (path) => {
      expect(safeRedirectTarget(path)).toBe(path);
    },
  );

  it.each([
    'https://evil.example',
    '//evil.example/admin',
    '/\\evil.example',
    '/administrator',
    '/shop',
    'admin/orders',
    '/admin/login',
    '/admin/login/verify',
    '/admin/../shop',
    '/admin/%2e%2e/shop',
    '/admin/%2E%2E/shop',
    '/admin/orders\tx',
    '/admin/orders\nx',
    '/admin?x=//evil',
    '',
    null,
    undefined,
  ])('falls back to the admin home for %s', (candidate) => {
    expect(safeRedirectTarget(candidate)).toBe('/admin');
  });
});
