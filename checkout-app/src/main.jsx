import React from 'react';
import { createRoot } from 'react-dom/client';
import { CheckoutProvider } from './CheckoutContext.jsx';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CheckoutProvider>
      <App />
    </CheckoutProvider>
  </React.StrictMode>
);
