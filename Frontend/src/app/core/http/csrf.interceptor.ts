import { HttpInterceptorFn } from '@angular/common/http';

export const CSRF_HEADER = 'X-Requested-With';

const CSRF_HEADER_VALUE = 'XMLHttpRequest';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export const csrfInterceptor: HttpInterceptorFn = (request, next) =>
  SAFE_METHODS.has(request.method)
    ? next(request)
    : next(request.clone({ setHeaders: { [CSRF_HEADER]: CSRF_HEADER_VALUE } }));
