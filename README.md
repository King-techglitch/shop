# Rwanda Shop

A responsive Rwanda-focused marketplace demo with a runnable Node.js/Express API. Sample listings and checkout are for demonstration only. Payment methods are explicitly mock options; no payment is processed.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm start
```

Open <http://localhost:3000>. For automatic server restarts while editing, run `npm run dev`.

## API

- `GET /api/health` — service status and mock-payment notice.
- `GET /api/categories` — supported marketplace categories.
- `GET /api/products` — sample product list. Optional query parameters: `q`, `category`, `location`, `minPrice`, `maxPrice`, `minRating`, and `sort` (`price-asc` or `rating`).
- `GET /api/products/:id` — product detail.
- `POST /api/orders` — creates a demo order. Send JSON with `items: [{ "productId": "coffee-001", "quantity": 1 }]`, `delivery: { "province": "Southern Province", "district": "Huye", "sector": "Ngoma", "neighborhood": "Town centre" }`, and a `paymentMethod` of `mobile-money-mock`, `card-mock`, or `cash-on-delivery-mock`.
- `GET /api/orders/:id` — retrieve a saved demo order.

Orders are stored locally in `.data/orders.json` and are not suitable for production. The API does not process payments, authenticate users, calculate live carrier availability, or protect personal order data. Before real use, add authentication and authorization, a production database, secure payment-provider integration, validated Rwanda-wide delivery pricing, privacy/security controls, and operational seller workflows.

All example product names, seller details, ratings, stock, and prices are sample content in RWF and are not verified real offers.
