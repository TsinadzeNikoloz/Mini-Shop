# Mini Shop

A simplified full-stack e-commerce app: browse products, manage a cart, and place orders. Prices and stock are always decided by the server, and orders are created in a database transaction so concurrent buyers can never oversell a product.

**Stack:** Node 22, Express, TypeScript, Prisma, MySQL 8 (Docker) · React, Vite, Tailwind, TanStack Query · Vitest, supertest

## Features

- Product catalog with stock labels
- Cart: add, remove, change quantities (kept in the browser, capped at stock)
- Subtotal, shipping (flat 5.00, free from 50.00) and total
- Checkout creates an order, saved with its order items
- Order page, "My orders" page (orders placed from this browser), and order statuses: `pending` → `paid` or `cancelled` (cancelling restocks)

## Setup

Requires **Node 22+** and **Docker** (used only for the database).

```bash
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env
npm run db:up            # start MySQL
npm run db:migrate       # create the tables
npm run db:seed          # load 12 sample products
npm run dev              # API on :8000, web app on :3000
```

Open **http://localhost:3000**. The defaults in `.env.example` work as they are (MySQL on host port `3307`).

Other scripts: `npm run db:down` (stop MySQL, data is kept), `npm run lint`, `npm run typecheck`, `npm run format`.

## Tests

```bash
npm run db:up   # the integration tests need MySQL
npm test
```

- Unit tests: pricing rules, order-item merging, status transitions, cart logic.
- Integration tests run against a **real MySQL** in a separate `shop_test` database (the tests refuse to run on any database not ending in `_test`). They cover order creation and totals, ignoring client-sent prices, 409 on low stock with nothing saved, concurrent orders for the last unit (exactly one succeeds), cancel restocking, and invalid status changes.
- If `shop_test` is missing, run `docker compose down -v`, then `db:up`, `db:migrate`, `db:seed` again (this wipes the dev data).

## API

Success responses are `{ "data": ... }`. Errors always look like `{ "error": { "code", "message", "details" } }`.

| Method | Path                     | Notes                                                                |
| ------ | ------------------------ | -------------------------------------------------------------------- |
| GET    | `/api/products`          | All products                                                         |
| GET    | `/api/products/:id`      | One product, or 404                                                  |
| POST   | `/api/orders`            | Create an order (below)                                              |
| GET    | `/api/orders/:id`        | Order with its items, or 404                                         |
| PATCH  | `/api/orders/:id/status` | `{"status":"paid"}` or `{"status":"cancelled"}`, from `pending` only |

Status codes: `400` validation, `404` not found, `409` not enough stock or illegal status change.

```bash
curl -X POST http://localhost:8000/api/orders -H "Content-Type: application/json" \
  -d '{"customer":{"name":"Ada Lovelace","email":"ada@example.com"},"items":[{"productId":1,"quantity":2}]}'
```

The client sends **only ids and quantities**; any price in the body is ignored. If stock is short, the response is `409` and names the products:

```json
{
	"error": {
		"code": "INSUFFICIENT_STOCK",
		"message": "Not enough stock",
		"details": {
			"products": [
				{
					"productId": 12,
					"name": "Vintage Camera Strap",
					"requested": 1,
					"available": 0
				}
			]
		}
	}
}
```

## Design decisions

- **Server-side prices.** The server reads prices from the database, calculates every total, and stores a snapshot of the product name and price on each order item. The cart shows an estimate with the same rules (the shipping constants exist in `backend/src/domain/pricing.ts` and `frontend/src/utils/pricing.ts`); the confirmation page shows the server's numbers.
- **Money in integer cents,** to avoid floating point errors.
- **One transaction per order.** For each product the order runs `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`. The check and the decrement are a single statement, so two buyers of the last unit take turns on the row lock, and the loser changes 0 rows, rolls everything back and gets a 409. Product ids are processed in ascending order so concurrent orders cannot deadlock. Prisma cannot express that conditional update, so it (and the status lock below) uses raw SQL.
- **Status changes lock the order row** (`SELECT ... FOR UPDATE`), so cancelling the same order twice restocks once.
- **Layering:** routes → controllers → services → repositories. Controllers hold no business logic.
- **The cart lives in the browser** (`localStorage`). There are no accounts, so the server only needs to know about a cart at checkout, where it re-checks stock. The trade-off is that a cart does not follow the user across devices.
- **"My orders" is browser-only** for the same reason: without accounts, listing all orders would expose every customer's data.
- **Out of scope on purpose:** authentication, payments, an admin UI.

## What I would do next

- Payments: create the order as `pending`, pay via Stripe Checkout, and mark it `paid` from a webhook (the transition already exists).
- Accounts, so orders follow the user, plus an admin view.
- Cancel unpaid orders after a while to release stock; an idempotency key on `POST /api/orders`.
- Retry on deadlock, rate limiting, pagination and search, CI, and browser end-to-end tests.

Product images come from picsum.photos, so the catalog images need internet access.

## AI tools

Built with the help of an AI coding assistant (Claude Code), as the assignment allows.
