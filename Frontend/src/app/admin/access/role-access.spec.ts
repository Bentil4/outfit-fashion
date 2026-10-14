import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AccessDenied } from '../access-denied/access-denied';
import { AuthService } from '../auth/auth.service';
import { loadPageForRole, titleForRole } from './role-access';

@Component({ template: '' })
class Page {}

describe('role access', () => {
  const user = vi.fn();
  const loadPage = vi.fn(() => Promise.resolve(Page));

  beforeEach(() => {
    loadPage.mockClear();
    TestBed.configureTestingModule({ providers: [{ provide: AuthService, useValue: { user } }] });
  });

  const load = (path: string) =>
    TestBed.runInInjectionContext(() => loadPageForRole(path, loadPage));

  const title = (path: string) =>
    TestBed.runInInjectionContext(() =>
      titleForRole(path, 'Users | Outfit Fashion')(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

  it('loads the page for an admin on an admin-only route', async () => {
    user.mockReturnValue({ role: 'admin' });
    expect(await load('users')).toBe(Page);
    expect(title('users')).toBe('Users | Outfit Fashion');
  });

  it('shows the access-denied page to staff without loading the page', async () => {
    user.mockReturnValue({ role: 'staff' });
    expect(await load('users')).toBe(AccessDenied);
    expect(loadPage).not.toHaveBeenCalled();
    expect(title('users')).toBe('No access | Outfit Fashion');
  });

  it('loads a staff route for staff', async () => {
    user.mockReturnValue({ role: 'staff' });
    expect(await load('orders')).toBe(Page);
  });
});
