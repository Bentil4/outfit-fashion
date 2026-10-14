import { ADMIN_ACCESS_MATRIX, isRoleAllowed } from './access-matrix';

describe('access matrix', () => {
  it('lists every admin route once', () => {
    const paths = ADMIN_ACCESS_MATRIX.map((entry) => entry.path);
    expect(new Set(paths).size).toBe(16);
  });

  it('lets staff open orders, products, stock and today', () => {
    const paths = ['orders', 'orders/:id', 'daily', 'products', 'products/new', 'products/:id'];
    expect([...paths, 'stock'].every((path) => isRoleAllowed(path, 'staff'))).toBe(true);
  });

  it('keeps settings and its hub screens admin only', () => {
    const paths = ['homepage', 'lookbook', 'lookbook/:id', 'discounts', 'delivery-areas'];
    const adminOnly = [...paths, 'stockrooms', 'newsletter', 'users', 'settings'];
    expect(adminOnly.every((path) => !isRoleAllowed(path, 'staff'))).toBe(true);
    expect(adminOnly.every((path) => isRoleAllowed(path, 'admin'))).toBe(true);
  });

  it('allows nobody on an unknown path or without a role', () => {
    expect(isRoleAllowed('nope', 'admin')).toBe(false);
    expect(isRoleAllowed('orders', undefined)).toBe(false);
  });
});
