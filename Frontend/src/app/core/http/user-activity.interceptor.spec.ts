import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { asUserActivity } from './user-activity';
import { userActivityInterceptor } from './user-activity.interceptor';

describe('userActivityInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([userActivityInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  it('adds the activity header to a user-initiated request', () => {
    http.get('/api/v1/auth/me', asUserActivity({})).subscribe();
    const request = controller.expectOne('/api/v1/auth/me');
    expect(request.request.headers.get('X-User-Activity')).toBe('1');
  });

  it('sends no activity header on a background request', () => {
    http.get('/api/v1/auth/me').subscribe();
    const request = controller.expectOne('/api/v1/auth/me');
    expect(request.request.headers.has('X-User-Activity')).toBe(false);
  });

  it('strips a forged activity header from a background request', () => {
    http.get('/api/v1/auth/me', { headers: { 'X-User-Activity': '1' } }).subscribe();
    const request = controller.expectOne('/api/v1/auth/me');
    expect(request.request.headers.has('X-User-Activity')).toBe(false);
  });
});
