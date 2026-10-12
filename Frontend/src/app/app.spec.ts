import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App shell', () => {
  const render = () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(App);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('puts the skip link first in tab order', () => {
    const shell = render();
    const firstFocusable = shell.querySelector(
      'a[href], button, input, select, textarea, [tabindex="0"]',
    );
    expect(firstFocusable?.classList.contains('skip-link')).toBe(true);
    expect(firstFocusable?.textContent?.trim()).toBe('Skip to main content');
  });

  it('focuses main directly from the skip link and keeps the router out of it', () => {
    const shell = render();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    shell.querySelector('.skip-link')?.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(shell.querySelector('main'));
  });

  it('has one main landmark that is a programmatic focus target', () => {
    const shell = render();
    const mains = shell.querySelectorAll('main');
    expect(mains).toHaveLength(1);
    expect(mains[0].id).toBe('main-content');
    expect(mains[0].getAttribute('tabindex')).toBe('-1');
  });

  it('mounts exactly one empty status and one empty alert region outside control flow', () => {
    const shell = render();
    const status = shell.querySelectorAll('[role="status"]');
    const alert = shell.querySelectorAll('[role="alert"]');
    expect(status).toHaveLength(1);
    expect(alert).toHaveLength(1);
    expect(status[0].textContent?.trim()).toBe('');
    expect(alert[0].textContent?.trim()).toBe('');
  });
});
