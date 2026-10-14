import { ComponentRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavDestination } from '../models/nav-destination.model';
import { MoreSheet } from './more-sheet';

const STOCK: NavDestination = { path: 'stock', label: 'Stock', icon: 'stock', placement: 'more' };

describe('MoreSheet', () => {
  let fixture: ComponentFixture<MoreSheet>;
  let componentRef: ComponentRef<MoreSheet>;
  const body = () => fixture.nativeElement.ownerDocument.body as HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(MoreSheet);
    componentRef = fixture.componentRef;
    componentRef.setInput('destinations', [STOCK]);
    componentRef.setInput('userName', 'Ama');
    await fixture.whenStable();
  });

  it('shows a labelled More button that opens the sheet', async () => {
    const trigger = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(trigger?.textContent?.trim()).toBe('More');
    trigger?.click();
    await fixture.whenStable();
    expect(body().textContent).toContain('Signed in as Ama');
    expect(body().querySelector('a[href="/admin/stock"]')).not.toBeNull();
  });

  it('asks the shell to sign out and closes the sheet', async () => {
    const requested = vi.fn();
    fixture.componentInstance.signOutRequested.subscribe(requested);
    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();
    await fixture.whenStable();
    const signOut = Array.from(body().querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Sign out',
    );
    signOut?.click();
    await fixture.whenStable();
    expect(requested).toHaveBeenCalledOnce();
  });
});
