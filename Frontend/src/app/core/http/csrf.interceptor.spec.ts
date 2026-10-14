import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { csrfInterceptor } from './csrf.interceptor';

describe('csrfInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([csrfInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  it('adds the CSRF header to state-changing requests', () => {
    http.post('/api/v1/auth/login', {}).subscribe();
    const request = controller.expectOne('/api/v1/auth/login');
    expect(request.request.headers.get('X-Requested-With')).toBe('XMLHttpRequest');
  });

  it('leaves safe requests without the CSRF header', () => {
    http.get('/api/v1/auth/me').subscribe();
    const request = controller.expectOne('/api/v1/auth/me');
    expect(request.request.headers.has('X-Requested-With')).toBe(false);
  });
});
