import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AccessDenied } from '../access-denied/access-denied';
import { AuthService } from '../auth/auth.service';
import { roleCanOpen } from './role-access';

@Component({ template: '<h1>Users page</h1>' })
class Page {}

@Component({ template: '' })
class Elsewhere {}

describe('roleCanOpen', () => {
  const user = signal<{ role: string } | null>(null);
  const restoreSession = vi.fn(() => Promise.resolve(true));

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { user: user.asReadonly(), restoreSession } },
        provideRouter([
          { path: 'users', canMatch: [roleCanOpen('users')], component: Page },
          { path: 'users', component: AccessDenied },
          { path: 'orders', component: Elsewhere },
        ]),
      ],
    });
  });

  const open = async (url: string) => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  };

  it('opens the page for an admin', async () => {
    user.set({ role: 'admin' });
    const harness = await open('/users');
    expect(harness.routeNativeElement?.textContent).toContain('Users page');
  });

  it('shows staff the access-denied page on the same URL', async () => {
    user.set({ role: 'staff' });
    const harness = await open('/users');
    expect(harness.routeNativeElement?.textContent).toContain('You do not have access');
    expect(TestBed.inject(Router).url).toBe('/users');
  });

  it('decides again when the role changes after the route has loaded once', async () => {
    user.set({ role: 'admin' });
    const harness = await open('/users');
    await harness.navigateByUrl('/orders');
    user.set({ role: 'staff' });
    await harness.navigateByUrl('/users');
    expect(harness.routeNativeElement?.textContent).toContain('You do not have access');
    await harness.navigateByUrl('/orders');
    user.set({ role: 'admin' });
    await harness.navigateByUrl('/users');
    expect(harness.routeNativeElement?.textContent).toContain('Users page');
  });
});
