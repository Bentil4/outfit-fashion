import { _IdGenerator } from '@angular/cdk/a11y';
import { inject } from '@angular/core';

// Per-application counter keeps server and client ids identical during hydration.
export function uniqueId(prefix: string): string {
  return inject(_IdGenerator).getId(`${prefix}-`);
}
