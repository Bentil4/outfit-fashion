import { TestBed } from '@angular/core/testing';
import { ErrorSummary } from './error-summary';

describe('ErrorSummary', () => {
  const create = (errors: { fieldId: string; message: string }[], focusRequest = 0) => {
    document.body.insertAdjacentHTML('beforeend', '<input id="name-field" />');
    const fixture = TestBed.createComponent(ErrorSummary);
    fixture.componentRef.setInput('errors', errors);
    fixture.componentRef.setInput('focusRequest', focusRequest);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  };

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders nothing for zero errors', () => {
    const { root } = create([]);
    expect(root.innerHTML.replace(/<!--.*?-->/g, '').trim()).toBe('');
  });

  it('is focusable but not a live region', () => {
    const { root } = create([{ fieldId: 'name-field', message: 'Enter a name.' }]);
    const summary = root.querySelector('section')!;
    expect(summary.getAttribute('tabindex')).toBe('-1');
    expect(summary.hasAttribute('role')).toBe(false);
    expect(summary.hasAttribute('aria-live')).toBe(false);
  });

  it('links only to ids that exist and lists the rest as plain text', () => {
    const { root } = create([
      { fieldId: 'name-field', message: 'Enter a name.' },
      { fieldId: 'missing-field', message: 'Enter a phone number.' },
    ]);
    const links = root.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('#name-field');
    expect(root.textContent).toContain('Enter a phone number.');
  });

  it('moves focus to the field when a link is activated', () => {
    const { root } = create([{ fieldId: 'name-field', message: 'Enter a name.' }]);
    root.querySelector('a')!.click();
    expect(document.activeElement?.id).toBe('name-field');
  });

  it('does not take focus before any submit', () => {
    create([{ fieldId: 'name-field', message: 'Enter a name.' }]);
    TestBed.tick();
    expect(document.activeElement).toBe(document.body);
  });

  it('takes focus on every failed submit', () => {
    const { fixture, root } = create([{ fieldId: 'name-field', message: 'Enter a name.' }], 1);
    TestBed.tick();
    const summary = root.querySelector('section');
    expect(document.activeElement).toBe(summary);
    (document.querySelector('#name-field') as HTMLElement).focus();
    fixture.componentRef.setInput('focusRequest', 2);
    fixture.detectChanges();
    TestBed.tick();
    expect(document.activeElement).toBe(summary);
  });

  it('does not refocus when only the errors change', () => {
    const { fixture, root } = create([{ fieldId: 'name-field', message: 'Enter a name.' }], 1);
    TestBed.tick();
    (document.querySelector('#name-field') as HTMLElement).focus();
    fixture.componentRef.setInput('errors', [
      { fieldId: 'name-field', message: 'Enter a name.' },
      { fieldId: 'name-field', message: 'Name is too short.' },
    ]);
    fixture.detectChanges();
    TestBed.tick();
    expect(document.activeElement?.id).toBe('name-field');
    expect(root.querySelectorAll('li')).toHaveLength(2);
  });
});
