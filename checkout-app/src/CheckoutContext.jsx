import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useMemo,
} from 'react';
import { reducer } from './reducer.js';
import { loadState, saveState } from './storage.js';

const Context = createContext(null);

export function CheckoutProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    setSaved(saveState(state));
  }, [state]);

  const value = useMemo(() => ({ state, dispatch, saved }), [state, saved]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useCheckout = () => useContext(Context);
