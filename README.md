# Rwanda Shop

A responsive Rwanda-focused marketplace concept with a locally focused storefront and a runnable Node.js/Express demonstration API. Example listings, seller information, delivery estimates, reviews, tracking, and checkout are clearly marked as sample content. Payment choices are mockups only; no payment is processed.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm start
```

Open <http://localhost:3000>. For automatic server restarts while editing, run `npm run dev`.

## Marketplace experience

- Responsive product discovery, category browsing, autocomplete, filters, saved items, product details, cart and demo checkout.
- Location selection across all five provinces, districts, sectors and neighborhoods; delivery and pickup details are shown as examples.
- English, Kinyarwanda and French language selector. Product copy is currently sample English content; the selector preference is saved locally.
- Seller area preview, support and safe-shopping information, sample order confirmation and tracking.
- RWF is used for all example prices. Nothing in this demo verifies a seller, offer, delivery estimate or review.

## API

- `GET /api/health` — service status and mock-payment notice.
- `GET /api/categories` — supported marketplace categories.
- `GET /api/products` — sample product list. Optional query parameters: `q`, `category`, `location`, `minPrice`, `maxPrice`, `minRating`, and `sort` (`price-asc` or `rating`).
- `GET /api/products/:id` — product detail.
- `POST /api/orders` — creates a demo order. Send JSON with `items: [{ "productId": "coffee-001", "quantity": 1 }]`, `delivery: { "province": "Southern Province", "district": "Huye", "sector": "Tumba", "neighborhood": "Example cell" }`, and a mock payment method (`mobile-money-mock`, `card-mock`, or `cash-on-delivery-mock`).
- `GET /api/orders/:id` — retrieve a saved demo order.

Orders are stored locally in `.data/orders.json` and are not suitable for production. The API does not process payments, authenticate users, calculate live carrier availability, or protect personal data. Do not enter real payment credentials.

All example product names, seller details, ratings, stock, and prices are sample content in RWF and are not verified real offers.
