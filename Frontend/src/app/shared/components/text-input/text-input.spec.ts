import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { TextInput } from './text-input';

describe('TextInput', () => {
  const create = (inputs: Record<string, unknown> = {}) => {
    const fixture = TestBed.createComponent(TextInput);
    fixture.componentRef.setInput('label', 'Full name');
    fixture.componentRef.setInput('control', new FormControl('', { nonNullable: true }));
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, root, input: () => root.querySelector('input')! };
  };

  it('has a visible label bound to the input', () => {
    const { root, input } = create();
    const label = root.querySelector('label')!;
    expect(label.textContent).toContain('Full name');
    expect(label.getAttribute('for')).toBe(input().id);
  });

  it('shows the word required for required fields', () => {
    const { root, input } = create({ required: true });
    expect(root.querySelector('label')?.textContent).toContain('required');
    expect(input().getAttribute('aria-required')).toBe('true');
  });

  it('gives every input a unique id', () => {
    const first = create().input().id;
    const second = create().input().id;
    expect(first).not.toBe(second);
  });

  it('has no aria-describedby without hint, prefix or error', () => {
    expect(create().input().hasAttribute('aria-describedby')).toBe(false);
  });

  it('links the hint and the error through aria-describedby', () => {
    const { root, input } = create({ hint: 'As on delivery.', error: 'Enter a name.' });
    const ids = input().getAttribute('aria-describedby')!.split(' ');
    expect(ids).toHaveLength(2);
    expect(ids.map((id) => root.querySelector(`#${id}`)?.textContent?.trim())).toEqual([
      'As on delivery.',
      'Enter a name.',
    ]);
    expect(input().getAttribute('aria-invalid')).toBe('true');
  });

  it('removes the error id from aria-describedby when the error clears', () => {
    const { fixture, input } = create({ hint: 'As on delivery.', error: 'Enter a name.' });
    fixture.componentRef.setInput('error', null);
    fixture.detectChanges();
    const ids = input().getAttribute('aria-describedby')!.split(' ');
    expect(ids).toHaveLength(1);
    expect(ids[0]).toContain('hint');
    expect(input().hasAttribute('aria-invalid')).toBe(false);
  });

  it('removes aria-describedby entirely when the last description clears', () => {
    const { fixture, input } = create({ error: 'Enter a name.' });
    fixture.componentRef.setInput('error', null);
    fixture.detectChanges();
    expect(input().hasAttribute('aria-describedby')).toBe(false);
  });

  it('renders the error with an icon and keeps what the user typed', () => {
    const { fixture, root, input } = create({ error: 'Enter a name.' });
    const control = fixture.componentRef.instance.control();
    control.setValue('Ama');
    fixture.detectChanges();
    expect(root.querySelector('p app-icon svg')).not.toBeNull();
    expect(input().value).toBe('Ama');
  });

  it('describes the visible prefix without making it part of the value', () => {
    const { root, input } = create({ prefix: 'GH₵' });
    const prefixId = input().getAttribute('aria-describedby')!;
    expect(root.querySelector(`#${prefixId}`)?.textContent?.trim()).toBe('GH₵');
    expect(input().value).toBe('');
  });

  it('links an external alert and marks the input invalid while it shows', () => {
    const { fixture, input } = create({ alertId: 'code-alert' });
    expect(input().getAttribute('aria-describedby')).toBe('code-alert');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    fixture.componentRef.setInput('alertId', null);
    fixture.detectChanges();
    expect(input().hasAttribute('aria-describedby')).toBe(false);
  });

  it('passes pattern, inputmode and autocomplete to the native input', () => {
    const { input } = create({
      pattern: '[0-9]*',
      inputmode: 'numeric',
      autocomplete: 'one-time-code',
    });
    expect(input().getAttribute('pattern')).toBe('[0-9]*');
    expect(input().getAttribute('inputmode')).toBe('numeric');
    expect(input().getAttribute('autocomplete')).toBe('one-time-code');
  });
});
