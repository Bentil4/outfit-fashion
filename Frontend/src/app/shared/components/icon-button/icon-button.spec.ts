import { TestBed } from '@angular/core/testing';
import { IconButton } from './icon-button';

describe('IconButton', () => {
  const create = (label: string) => {
    const fixture = TestBed.createComponent(IconButton);
    fixture.componentRef.setInput('label', label);
    fixture.componentRef.setInput('icon', 'search');
    return fixture;
  };

  it('uses the trimmed label as its accessible name', () => {
    const fixture = create('  Open cart, 2 items  ');
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(button?.getAttribute('aria-label')).toBe('Open cart, 2 items');
  });

  it('is a 44px round button with a decorative icon', () => {
    const fixture = create('Search');
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(button?.className).toContain('size-11');
    expect(button?.className).toContain('rounded-full');
    expect(button?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it.each([
    ['empty', ''],
    ['whitespace-only', '   '],
  ])('throws in dev mode for an %s name', (_n, label) => {
    const fixture = create(label);
    expect(() => fixture.detectChanges()).toThrow(/accessible name/);
  });
});
