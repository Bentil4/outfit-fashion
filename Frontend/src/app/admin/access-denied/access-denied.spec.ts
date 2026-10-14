import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AccessDenied } from './access-denied';

describe('AccessDenied', () => {
  it('renders the message and a link home', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AccessDenied);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toBe('No access');
    expect(root.textContent).toContain('You do not have access to this page.');
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/admin');
  });
});
