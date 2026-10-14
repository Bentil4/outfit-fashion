import { NavDestination } from './models/nav-destination.model';

// Paths are keys of the access matrix, which decides which role sees each destination.
export const NAV_DESTINATIONS: readonly NavDestination[] = [
  { path: 'orders', label: 'Orders', icon: 'orders', placement: 'tab' },
  { path: 'products', label: 'Products', icon: 'products', placement: 'tab' },
  { path: 'daily', label: 'Today', icon: 'today', placement: 'tab' },
  { path: 'stock', label: 'Stock', icon: 'stock', placement: 'more' },
  { path: 'settings', label: 'Settings', icon: 'settings', placement: 'more' },
];
