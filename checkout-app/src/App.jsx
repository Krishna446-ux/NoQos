import React from 'react';
import { useCheckout } from './CheckoutContext.jsx';
import { products, total } from './reducer.js';
import { useServerHealth, useCheckoutTracking } from './useLifecycle.js';

const steps = ['Cart', 'Shipping', 'Payment', 'Review'];
const money = (n) => '₹' + n.toLocaleString('en-IN');

export default function App() {
  const { state: s, dispatch: d, saved } = useCheckout();
  const health = useServerHealth();
  useCheckoutTracking(s.step, s.complete);
  const valid =
    s.step === 0
      ? total(s) > 0
      : s.step === 1
        ? Object.values(s.shipping).every((v) => v.trim())
        : true;

  return (
    <main>
      <header>
        <span className="brand">CHECKOUT / LAB</span>
        <span className="status">Server: {health}</span>
      </header>
      <h1>Complete your order</h1>
      <p className="muted">A persistent, four-step checkout experience.</p>
      <nav aria-label="Checkout progress">
        {steps.map((name, i) => (
          <span
            key={name}
            className={i === s.step ? 'active' : ''}
            aria-current={i === s.step ? 'step' : undefined}
          >
            {i + 1}. {name}
          </span>
        ))}
      </nav>
      <section className="panel">
        {s.complete ? (
          <>
            <h2>Order confirmed</h2>
            <p>
              Your demo order has been saved locally. No payment was processed.
            </p>
            <button onClick={() => d({ type: 'RESET' })}>
              Start new order
            </button>
          </>
        ) : (
          <>
            <h2>{steps[s.step]}</h2>
            {s.step === 0 &&
              products.map((p) => (
                <div className="item" key={p.id}>
                  <div>
                    <strong>{p.name}</strong>
                    <p>{money(p.price)}</p>
                  </div>
                  <div className="quantity">
                    <button
                      aria-label={'Remove ' + p.name}
                      disabled={!s.cart[p.id]}
                      onClick={() =>
                        d({ type: 'QUANTITY', id: p.id, delta: -1 })
                      }
                    >
                      −
                    </button>
                    <span>{s.cart[p.id]}</span>
                    <button
                      aria-label={'Add ' + p.name}
                      onClick={() =>
                        d({ type: 'QUANTITY', id: p.id, delta: 1 })
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            {s.step === 1 &&
              Object.entries(s.shipping).map(([field, value]) => (
                <label key={field}>
                  {
                    { name: 'Full name', city: 'City', postal: 'Postal code' }[
                      field
                    ]
                  }
                  <input
                    value={value}
                    onChange={(e) =>
                      d({ type: 'SHIPPING', field, value: e.target.value })
                    }
                    required
                    autoComplete="off"
                  />
                </label>
              ))}
            {s.step === 2 &&
              [
                ['cod', 'Cash on delivery'],
                ['mock', 'Demo online payment'],
              ].map(([value, label]) => (
                <label className="option" key={value}>
                  <input
                    type="radio"
                    name="payment"
                    checked={s.payment === value}
                    onChange={() => d({ type: 'PAYMENT', value })}
                  />
                  {label}
                </label>
              ))}
            {s.step === 3 && (
              <>
                <p>
                  Deliver to: {s.shipping.name}, {s.shipping.city} —{' '}
                  {s.shipping.postal}
                </p>
                <p>
                  Payment:{' '}
                  {s.payment === 'cod'
                    ? 'Cash on delivery'
                    : 'Demo online payment'}
                </p>
                {products
                  .filter((p) => s.cart[p.id] > 0)
                  .map((p) => (
                    <p key={p.id}>
                      {p.name} × {s.cart[p.id]} —{' '}
                      {money(p.price * s.cart[p.id])}
                    </p>
                  ))}
              </>
            )}
            <div className="total">
              <span>Order total</span>
              <strong>{money(total(s))}</strong>
            </div>
            <div className="actions">
              <button
                className="secondary"
                disabled={s.step === 0}
                onClick={() => d({ type: 'BACK' })}
              >
                Back
              </button>
              <button
                disabled={!valid}
                onClick={() => d({ type: s.step === 3 ? 'CONFIRM' : 'NEXT' })}
              >
                {s.step === 3 ? 'Confirm demo order' : 'Continue'}
              </button>
            </div>
          </>
        )}
      </section>
      <footer role="status">
        {saved
          ? 'Progress saved in this browser'
          : 'Local cache unavailable — progress may be lost'}{' '}
        · Demo only. Use fictional shipping details.
      </footer>
    </main>
  );
}
