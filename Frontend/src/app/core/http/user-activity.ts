import { HttpContext, HttpContextToken } from '@angular/common/http';

export const USER_ACTIVITY_HEADER = 'X-User-Activity';

export const USER_ACTIVITY = new HttpContextToken<boolean>(() => false);

export function asUserActivity<T extends object>(options: T): T & { context: HttpContext } {
  return { ...options, context: new HttpContext().set(USER_ACTIVITY, true) };
}
