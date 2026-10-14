import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { AuthService } from './auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const restoreSession = vi.fn();

  const run = (url: string) => {
    const state = { url } as RouterStateSnapshot;
    return TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, state));
  };

  beforeEach(() => {
    restoreSession.mockReset();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { restoreSession } }],
    });
  });

  it('lets a signed-in user through', async () => {
    restoreSession.mockResolvedValue(true);
    expect(await run('/admin')).toBe(true);
  });

  it('sends a visitor without a session to sign in, keeping the intended route', async () => {
    restoreSession.mockResolvedValue(false);
    const result = await run('/admin/orders?page=2');
    expect(TestBed.inject(Router).serializeUrl(result as never)).toBe(
      '/admin/login?redirect=%2Fadmin%2Forders%3Fpage%3D2',
    );
  });
});
