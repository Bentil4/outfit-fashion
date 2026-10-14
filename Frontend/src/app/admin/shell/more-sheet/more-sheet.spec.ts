import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NavDestination } from '../models/nav-destination.model';
import { MoreSheet } from './more-sheet';

@Component({ template: '' })
class Page {}

const STOCK: NavDestination = { path: 'stock', label: 'Stock', icon: 'stock', placement: 'more' };

describe('MoreSheet', () => {
  let fixture: ComponentFixture<MoreSheet>;
  const body = () => fixture.nativeElement.ownerDocument.body as HTMLElement;
  const dialog = () => body().querySelector('[role="dialog"]');
  const stockLink = () => body().querySelector<HTMLAnchorElement>('a[href="/admin/stock"]');

  const openSheet = async () => {
    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'admin', children: [{ path: 'stock', component: Page }] }]),
      ],
    });
    fixture = TestBed.createComponent(MoreSheet);
    fixture.componentRef.setInput('destinations', [STOCK]);
    fixture.componentRef.setInput('userName', 'Ama');
    await fixture.whenStable();
  });

  it('shows a labelled More button that opens the sheet', async () => {
    const trigger = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(trigger?.textContent?.trim()).toBe('More');
    await openSheet();
    expect(body().textContent).toContain('Signed in as Ama');
    expect(stockLink()).not.toBeNull();
  });

  it('marks the current destination with aria-current and the active styling', async () => {
    await TestBed.inject(Router).navigateByUrl('/admin/stock');
    await openSheet();
    expect(stockLink()?.getAttribute('aria-current')).toBe('page');
    expect(stockLink()?.className).toContain('bg-primary-fixed');
  });

  it('does not mark a destination that is not current', async () => {
    await openSheet();
    expect(stockLink()?.hasAttribute('aria-current')).toBe(false);
  });

  it('closes the sheet when a link is chosen', async () => {
    await openSheet();
    expect(dialog()).not.toBeNull();
    stockLink()?.click();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(TestBed.inject(Router).url).toBe('/admin/stock');
  });

  it('asks the shell to sign out and closes the sheet', async () => {
    const requested = vi.fn();
    fixture.componentInstance.signOutRequested.subscribe(requested);
    await openSheet();
    const signOut = Array.from(body().querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Sign out',
    );
    signOut?.click();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(requested).toHaveBeenCalledOnce();
  });
});
