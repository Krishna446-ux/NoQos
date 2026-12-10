import { initialState, products } from './reducer.js';

export const KEY = 'checkout:v1';

export function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));

    const valid =
      s &&
      Number.isInteger(s.step) &&
      s.step >= 0 &&
      s.step <= 3 &&
      products.every(
        (p) =>
          Number.isInteger(s.cart?.[p.id]) &&
          s.cart[p.id] >= 0 &&
          s.cart[p.id] <= 99
      ) &&
      Object.keys(initialState.shipping).every(
        (k) => typeof s.shipping?.[k] === 'string'
      ) &&
      ['cod', 'mock'].includes(s.payment) &&
      typeof s.complete === 'boolean';

    return valid ? s : initialState;
  } catch {
    return initialState;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
