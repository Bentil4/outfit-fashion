import { adminPageRoutes } from './admin-page.routes';
import { authGuard } from './auth/auth.guard';
import { adminRoutes } from './admin.routes';

describe('adminRoutes', () => {
  it('guards the home page, the role-aware pages and a catch-all for unknown admin URLs', () => {
    const guarded = adminRoutes.find((route) => route.canActivate?.includes(authGuard));
    expect(guarded?.children?.map((child) => child.path)).toEqual([
      '',
      ...adminPageRoutes.map((route) => route.path),
      '**',
    ]);
  });

  it('leaves the login routes unguarded', () => {
    const open = adminRoutes.filter((route) => route.path?.startsWith('login'));
    expect(open).toHaveLength(4);
    expect(open.every((route) => !route.canActivate)).toBe(true);
  });
});
