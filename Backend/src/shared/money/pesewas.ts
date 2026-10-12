export type Pesewas = number;

const PESEWAS_PER_CEDI = 100;
const HALF_CEDI = 50;

export function assertPesewas(value: number): Pesewas {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Pesewas must be a safe integer, received ${value}`);
  }
  return value;
}

export function addPesewas(...amounts: Pesewas[]): Pesewas {
  return assertPesewas(amounts.reduce((total, amount) => total + assertPesewas(amount), 0));
}

export function subtractPesewas(minuend: Pesewas, subtrahend: Pesewas): Pesewas {
  return assertPesewas(assertPesewas(minuend) - assertPesewas(subtrahend));
}

export function multiplyPesewas(amount: Pesewas, quantity: number): Pesewas {
  return assertPesewas(assertPesewas(amount) * assertPesewas(quantity));
}

export function cediToPesewas(wholeCedis: number): Pesewas {
  return multiplyPesewas(wholeCedis, PESEWAS_PER_CEDI);
}

export function roundCedi(amount: Pesewas): Pesewas {
  if (assertPesewas(amount) < 0) {
    throw new RangeError('roundCedi accepts only non-negative pesewas');
  }
  const remainder = amount % PESEWAS_PER_CEDI;
  const roundsUp = remainder >= HALF_CEDI;
  return amount - remainder + (roundsUp ? PESEWAS_PER_CEDI : 0);
}
