import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { MoneyInput } from './money-input';

describe('MoneyInput', () => {
  it('shows GH₵ as a visible prefix that is not part of the value', () => {
    const fixture = TestBed.createComponent(MoneyInput);
    const control = new FormControl('420.50', { nonNullable: true });
    fixture.componentRef.setInput('label', 'Price');
    fixture.componentRef.setInput('control', control);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('GH₵');
    expect(root.querySelector('input')?.value).toBe('420.50');
    expect(control.value).toBe('420.50');
  });

  it('forwards inputId so an error summary can link to the field', () => {
    const fixture = TestBed.createComponent(MoneyInput);
    fixture.componentRef.setInput('label', 'Price');
    fixture.componentRef.setInput('control', new FormControl('', { nonNullable: true }));
    fixture.componentRef.setInput('inputId', 'price-field');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('input')?.id).toBe('price-field');
  });
});
