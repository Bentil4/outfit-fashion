import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { client } from '../../api-client/client.gen';
import { provideHeyApiClient } from '../../api-client/client/client.gen';
import { csrfInterceptor } from './csrf.interceptor';
import { userActivityInterceptor } from './user-activity.interceptor';

export function provideApiHttp(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttpClient(withFetch(), withInterceptors([csrfInterceptor, userActivityInterceptor])),
    provideHeyApiClient(client),
  ]);
}
