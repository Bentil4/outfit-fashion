import { HttpInterceptorFn } from '@angular/common/http';
import { USER_ACTIVITY, USER_ACTIVITY_HEADER } from './user-activity';

export const userActivityInterceptor: HttpInterceptorFn = (request, next) => {
  const headers = request.headers.delete(USER_ACTIVITY_HEADER);
  const isUserInitiated = request.context.get(USER_ACTIVITY);
  return next(
    request.clone({ headers: isUserInitiated ? headers.set(USER_ACTIVITY_HEADER, '1') : headers }),
  );
};
