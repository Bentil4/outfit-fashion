import { AdminRole, AdminRouteAccess } from './models/access.model';

const ADMIN_ONLY: readonly AdminRole[] = ['admin'];
const STAFF_AND_ADMIN: readonly AdminRole[] = ['staff', 'admin'];

// [OPEN] The staff versus admin permission matrix is pending owner confirmation. This is the only
// place that decides which role reaches which admin route; the server still enforces access.
export const ADMIN_ACCESS_MATRIX: readonly AdminRouteAccess[] = [
  { path: 'orders', heading: 'Orders', roles: STAFF_AND_ADMIN },
  { path: 'orders/:id', heading: 'Order', roles: STAFF_AND_ADMIN },
  { path: 'daily', heading: 'Today', roles: STAFF_AND_ADMIN },
  { path: 'products', heading: 'Products', roles: STAFF_AND_ADMIN },
  { path: 'products/new', heading: 'New product', roles: STAFF_AND_ADMIN },
  { path: 'products/:id', heading: 'Product', roles: STAFF_AND_ADMIN },
  { path: 'stock', heading: 'Stock', roles: STAFF_AND_ADMIN },
  { path: 'homepage', heading: 'Homepage', roles: ADMIN_ONLY },
  { path: 'lookbook', heading: 'Lookbook', roles: ADMIN_ONLY },
  { path: 'lookbook/:id', heading: 'Lookbook entry', roles: ADMIN_ONLY },
  { path: 'discounts', heading: 'Discounts', roles: ADMIN_ONLY },
  { path: 'delivery-areas', heading: 'Delivery areas', roles: ADMIN_ONLY },
  { path: 'stockrooms', heading: 'Stockrooms', roles: ADMIN_ONLY },
  { path: 'newsletter', heading: 'Newsletter', roles: ADMIN_ONLY },
  { path: 'users', heading: 'Users', roles: ADMIN_ONLY },
  { path: 'settings', heading: 'Settings', roles: ADMIN_ONLY },
];

export function isRoleAllowed(path: string, role: AdminRole | undefined): boolean {
  const entry = ADMIN_ACCESS_MATRIX.find((candidate) => candidate.path === path);
  return role !== undefined && !!entry?.roles.includes(role);
}
