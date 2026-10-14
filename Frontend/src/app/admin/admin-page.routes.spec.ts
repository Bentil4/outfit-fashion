import { ADMIN_ACCESS_MATRIX } from './access/access-matrix';
import { adminPageRoutes } from './admin-page.routes';
import { adminRoutes } from './admin.routes';

describe('adminPageRoutes', () => {
  it('has a lazy route with a title and heading for every matrix entry', () => {
    expect(adminPageRoutes.map((route) => route.path)).toEqual(
      ADMIN_ACCESS_MATRIX.flatMap((entry) => [entry.path, entry.path]),
    );
    expect(adminPageRoutes.every((route) => route.loadComponent && route.title)).toBe(true);
    const allowed = adminPageRoutes.filter((route) => route.canMatch);
    expect(allowed).toHaveLength(ADMIN_ACCESS_MATRIX.length);
    expect(allowed.every((route) => route.data?.['heading'])).toBe(true);
  });

  it('puts products/new before products/:id and sits inside the guarded group', () => {
    const paths = adminPageRoutes.map((route) => route.path);
    expect(paths.indexOf('products/new')).toBeLessThan(paths.indexOf('products/:id'));
    const guarded = adminRoutes.find((route) => route.canActivate);
    expect(guarded?.children).toEqual(expect.arrayContaining(adminPageRoutes));
  });
});
