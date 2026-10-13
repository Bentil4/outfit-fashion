import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { PageTitleStrategy } from './page-title.strategy';

describe('PageTitleStrategy', () => {
  const snapshot = {} as RouterStateSnapshot;

  it('sets only document.title from the route title', () => {
    const strategy = TestBed.inject(PageTitleStrategy);
    vi.spyOn(strategy, 'buildTitle').mockReturnValue('Admin | Outfit Fashion');
    strategy.updateTitle(snapshot);
    expect(TestBed.inject(Title).getTitle()).toBe('Admin | Outfit Fashion');
  });

  it('falls back to the brand title when a route has none', () => {
    const strategy = TestBed.inject(PageTitleStrategy);
    vi.spyOn(strategy, 'buildTitle').mockReturnValue(undefined);
    strategy.updateTitle(snapshot);
    expect(TestBed.inject(Title).getTitle()).toBe('Outfit Fashion');
  });
});
