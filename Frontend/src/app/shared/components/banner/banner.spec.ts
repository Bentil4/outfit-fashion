import { TestBed } from '@angular/core/testing';
import { Banner } from './banner';

describe('Banner', () => {
  const create = (variant: 'alert' | 'notice') => {
    const fixture = TestBed.createComponent(Banner);
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('renders the alert variant with the error container, 4px start border and an icon', () => {
    const banner = create('alert');
    expect(banner.className).toContain('bg-error-container');
    expect(banner.className).toContain('border-s-4');
    expect(banner.className).toContain('border-error');
    expect(banner.querySelector('svg')).not.toBeNull();
  });

  it('renders the notice variant in gold with an icon', () => {
    const banner = create('notice');
    expect(banner.className).toContain('bg-secondary-fixed');
    expect(banner.className).toContain('border-secondary');
    expect(banner.querySelector('svg')).not.toBeNull();
  });

  it('is inline and not a live region of its own', () => {
    expect(create('alert').hasAttribute('role')).toBe(false);
  });
});
