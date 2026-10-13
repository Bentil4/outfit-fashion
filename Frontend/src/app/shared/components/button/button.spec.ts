import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <app-button [variant]="variant" [disabledReason]="reason" (click)="clicks = clicks + 1">
      Add to cart
    </app-button>
  `,
})
class HostComponent {
  variant: 'primary' | 'whatsapp' = 'primary';
  reason: string | null = null;
  clicks = 0;
}

describe('Button', () => {
  const render = (setup: (host: HostComponent) => void = () => undefined) => {
    const fixture = TestBed.createComponent(HostComponent);
    setup(fixture.componentInstance);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      host: fixture.componentInstance,
      button: root.querySelector('button')!,
      root,
    };
  };

  it('is a plain enabled button without a reason', () => {
    const { button, host } = render();
    button.click();
    expect(host.clicks).toBe(1);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(button.getAttribute('type')).toBe('button');
  });

  it('uses aria-disabled, never native disabled, and keeps its label', () => {
    const { button } = render((host) => (host.reason = 'Choose a size first.'));
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.textContent).toContain('Add to cart');
    expect(button.tabIndex).toBe(0);
  });

  it('links the reason through aria-describedby and renders it as text', () => {
    const { button, root } = render((host) => (host.reason = 'Choose a size first.'));
    const reason = root.querySelector(`#${button.getAttribute('aria-describedby')}`);
    expect(reason?.textContent).toBe('Choose a size first.');
  });

  it('blocks the click in code when a reason is set', () => {
    const { button, host } = render((component) => (component.reason = 'Choose a size first.'));
    button.click();
    expect(host.clicks).toBe(0);
  });

  it('treats a whitespace-only reason as not disabled', () => {
    const { button, host } = render((component) => (component.reason = '   '));
    button.click();
    expect(host.clicks).toBe(1);
  });

  it('shows the WhatsApp glyph beside the label for the whatsapp variant', () => {
    const { root } = render((host) => (host.variant = 'whatsapp'));
    expect(root.querySelector('app-icon svg')).not.toBeNull();
  });
});
