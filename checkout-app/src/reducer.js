export const products = [
  { id: 1, name: 'Notebook', price: 249 },
  { id: 2, name: 'Desk lamp', price: 899 },
  { id: 3, name: 'Water bottle', price: 499 },
];

export const initialState = {
  step: 0,
  cart: { 1: 1, 2: 1, 3: 0 },
  shipping: { name: '', city: '', postal: '' },
  payment: 'cod',
  complete: false,
};

export const total = (s) =>
  products.reduce((sum, p) => sum + p.price * s.cart[p.id], 0);

export function reducer(s, a) {
  if (s.complete && a.type !== 'RESET') return s;

  switch (a.type) {
    case 'QUANTITY':
      return {
        ...s,
        cart: {
          ...s.cart,
          [a.id]: Math.max(0, Math.min(99, s.cart[a.id] + a.delta)),
        },
      };
    case 'SHIPPING':
      return { ...s, shipping: { ...s.shipping, [a.field]: a.value } };
    case 'PAYMENT':
      return { ...s, payment: a.value };
    case 'NEXT':
      return { ...s, step: Math.min(3, s.step + 1) };
    case 'BACK':
      return { ...s, step: Math.max(0, s.step - 1) };
    case 'CONFIRM':
      return s.step === 3 &&
        total(s) > 0 &&
        Object.values(s.shipping).every((v) => v.trim())
        ? { ...s, complete: true }
        : s;
    case 'RESET':
      return initialState;
    default:
      return s;
  }
}
