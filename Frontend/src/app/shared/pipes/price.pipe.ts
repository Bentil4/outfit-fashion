import { isDevMode, Pipe, PipeTransform } from '@angular/core';
import { formatPesewas } from '../utils/format-pesewas';

@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  transform(pesewas: unknown): string {
    const formatted = formatPesewas(pesewas);
    if (formatted === null && isDevMode()) {
      console.error('price pipe expects a non-negative integer number of pesewas, got:', pesewas);
    }
    return formatted ?? '';
  }
}
