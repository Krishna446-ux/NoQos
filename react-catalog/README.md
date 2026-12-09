# NoQs Catalog

A small, responsive product catalog and shopping cart built with React, Vite and Tailwind CSS.

## Features

- Browse a grid of products with image, category, description and price.
- Add any product to the cart.
- Increment or decrement item quantities from the cart.
- Items are automatically removed when their quantity reaches zero.
- Live total price and total quantity calculations.
- Responsive layout: a multi-column catalog with a sticky cart sidebar on desktop, stacked sections on mobile.

## Component architecture

```
src/
├── App.jsx                  Composes the catalog + cart and controls the layout
├── main.jsx                 React entry point
├── index.css                Tailwind import and base styles
├── components/
│   ├── Catalog.jsx          Responsive product grid
│   ├── ProductCard.jsx      Single product card with "Add to Cart"
│   ├── Cart.jsx             Cart container and empty state
│   ├── CartItem.jsx         Cart line item with quantity controls
│   └── CartSummary.jsx      Total quantity and total price
├── data/
│   └── product.js           Static product data
└── hooks/
    └── useCart.js           Cart state, handlers and derived totals
```

Each UI piece is a small, reusable component that receives data and callbacks through props.

## State management

Cart state lives in the `useCart` custom hook (`src/hooks/useCart.js`):

- `cart` — array of cart items (`{ ...product, quantity }`).
- `handleAdd(item)` — adds a new item or increments an existing one using immutable updates.
- `handleSubtract(item)` — decrements an item and removes it once the quantity reaches zero.
- `totalPrice` / `totalQuantity` — derived with `useMemo` so they only recalculate when the cart changes.

`App` calls the hook once and passes the values down. No Redux, Context, backend or other dependencies are used.

## Local setup

```bash
cd react-catalog
npm install
npm run dev
```

Open the URL printed by Vite (usually <http://localhost:5173>).

## Build

```bash
npm run build     # production build into dist/
npm run preview   # preview the production build locally
npm run lint      # run ESLint
```
