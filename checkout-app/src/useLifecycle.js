import { useEffect, useState } from 'react';

export function useServerHealth() {
  const [health, setHealth] = useState('Checking');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function check() {
      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}health.json`,
          { signal: controller.signal, cache: 'no-store' }
        );
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        if (active) {
          setHealth(
            data.status === 'ok' && data.checkoutEnabled
              ? 'Online'
              : 'Unavailable'
          );
        }
      } catch (error) {
        if (active && error.name !== 'AbortError') {
          setHealth('Unavailable');
        }
      }
    }

    check();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return health;
}

export function useCheckoutTracking(step, complete) {
  useEffect(() => {
    const track = () =>
      console.info('Checkout lifecycle', {
        step,
        complete,
        event: document.visibilityState,
      });

    track();
    document.addEventListener('visibilitychange', track);

    return () => {
      document.removeEventListener('visibilitychange', track);
      console.info('Checkout effect cleanup', step);
    };
  }, [step, complete]);
}
