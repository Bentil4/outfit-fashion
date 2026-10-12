import type { ValidationError } from 'class-validator';
import { createValidationException } from './validation-exception.factory.js';

describe('createValidationException', () => {
  it('returns a 400 envelope listing each field with its issues', () => {
    const errors: ValidationError[] = [
      { property: 'phone', constraints: { isPhoneNumber: 'phone must be valid' } },
    ];
    const exception = createValidationException(errors);
    expect(exception.getStatus()).toBe(400);
    expect(exception.envelope).toEqual({
      code: 'validation_failed',
      message: 'The request is invalid.',
      details: [{ field: 'phone', issues: ['phone must be valid'] }],
    });
  });

  it('reports nested failures under dotted field paths', () => {
    const errors: ValidationError[] = [
      {
        property: 'lines',
        children: [
          {
            property: '0',
            children: [{ property: 'quantity', constraints: { min: 'quantity must be >= 1' } }],
          },
        ],
      },
    ];
    expect(createValidationException(errors).envelope.details).toEqual([
      { field: 'lines.0.quantity', issues: ['quantity must be >= 1'] },
    ]);
  });
});
