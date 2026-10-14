import { IconName } from '../../../shared/models/icon.model';

export type NavPlacement = 'tab' | 'more';

export interface NavDestination {
  readonly path: string;
  readonly label: string;
  readonly icon: IconName;
  readonly placement: NavPlacement;
}
