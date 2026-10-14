import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { AdminShell } from './admin-shell';

@Component({ template: '<h1>Page</h1>' })
class Page {}

describe('AdminShell', () => {
  const user = signal<{ name: string; role: string } | null>(null);
  const signOut = vi.fn();

  const pageRoutes = [
    'orders',
    'orders/:id',
    'products',
    'daily',
    'stock',
    'settings',
    'login',
  ].map((path) => ({ path, component: Page }));

  const render = async (
    role: 'admin' | 'staff',
    url = '/admin/orders',
  ): Promise<ComponentFixture<AdminShell>> => {
    user.set({ name: 'Ama', role });
    const fixture = TestBed.createComponent(AdminShell);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture;
  };

  const texts = (fixture: ComponentFixture<AdminShell>, selector: string) =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(selector)).map((node) =>
      node.textContent?.trim(),
    );

  beforeEach(() => {
    signOut.mockReset();
    signOut.mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'admin', children: pageRoutes }]),
        { provide: AuthService, useValue: { user: user.asReadonly(), signOut } },
      ],
    });
  });

  it('shows staff the tab items, Stock and no Settings', async () => {
    const fixture = await render('staff');
    expect(texts(fixture, 'nav ul a')).toEqual(['Orders', 'Products', 'Today', 'Stock']);
    expect(texts(fixture, 'nav ul button')).toEqual(['More']);
  });

  it('shows an admin the staff items plus Settings', async () => {
    const fixture = await render('admin');
    expect(texts(fixture, 'nav ul a')).toEqual([
      'Orders',
      'Products',
      'Today',
      'Stock',
      'Settings',
    ]);
  });

  it('leaves admin-only destinations out of the DOM for staff', async () => {
    const fixture = await render('staff');
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('a[href="/admin/settings"]')).toBeNull();
    expect(root.textContent).not.toContain('Settings');
  });

  it('labels the navigation landmark', async () => {
    const fixture = await render('staff');
    const nav = (fixture.nativeElement as HTMLElement).querySelector('nav');
    expect(nav?.getAttribute('aria-label')).toBe('Admin');
  });

  it('marks the section of a nested route as the current page', async () => {
    const fixture = await render('staff', '/admin/orders/123');
    const current = (fixture.nativeElement as HTMLElement).querySelectorAll(
      '[aria-current="page"]',
    );
    expect(Array.from(current).map((node) => node.textContent?.trim())).toEqual(['Orders']);
  });

  it('shows the tab bar below the rail breakpoint and the rail from it', async () => {
    const fixture = await render('admin');
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('nav')?.className).toContain('md:flex-col');
    expect(root.querySelector('a[href="/admin/stock"]')?.closest('li')?.className).toContain(
      'hidden md:block',
    );
    expect(root.querySelector('app-admin-more-sheet')?.closest('li')?.className).toContain(
      'md:hidden',
    );
  });

  it('signs out from the rail and returns to the sign-in page', async () => {
    const fixture = await render('staff');
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'nav > div button',
    );
    button?.click();
    await fixture.whenStable();
    expect(signOut).toHaveBeenCalledOnce();
    expect(TestBed.inject(Router).url).toBe('/admin/login');
  });
});
