# Da Sto: full-stack online store

[![tests](https://github.com/Utopias187/E-commerce-Website-project/actions/workflows/test.yml/badge.svg)](https://github.com/Utopias187/E-commerce-Website-project/actions/workflows/test.yml)

An online store by Francisco Jaimes, built with React, Express, MongoDB and Stripe.

![The store's home page, with three demo products](docs/store.png)

## Features

- Browse, sort and search products
- Cart that survives a page reload and respects stock limits
- Accounts with hashed passwords and token-based login
- Checkout with Stripe, plus order history
- Admin dashboard to remove products and update order statuses
- REST API for auth, products, orders, reviews and payments, documented with Swagger

Reviews, and adding or editing products, are available through the API only.

## How payments are protected

The browser is never trusted with money:

1. It sends only product ids and quantities. The server looks up each price and works out the total.
2. The server charges the total saved on the order, and only for the customer who placed it.
3. The server asks Stripe whether the payment succeeded, and for the full amount, before marking an
   order paid and reducing stock.
4. Stripe also calls the server directly (a webhook), so an order is finished even if the customer pays
   and closes the page. The server checks Stripe's signature on each call.

However many of these arrive, and in any order, stock is reduced once.

## Run it locally

You need Node.js (22.22+, 24.15+ or 26+) and a MongoDB database, either local or on MongoDB Atlas.

```bash
git clone https://github.com/Utopias187/E-commerce-Website-project.git
cd E-commerce-Website-project
npm install
npm --prefix server install
```

Copy `.env.example` to `.env` and `server/.env.example` to `server/.env`, then fill in `MONGO_URI` and
`JWT_SECRET`. Stripe keys are optional: without them you can do everything except pay.

Start the API in one terminal:

```bash
cd server
npm run seed   # adds demo products, and an admin if ADMIN_EMAIL and ADMIN_PASSWORD are set
npm run dev
```

Start the website in another:

```bash
npm run dev
```

- Website: http://localhost:5173
- API docs: http://localhost:5001/api-docs

To try a payment, use Stripe test-mode keys and one of
[Stripe's test cards](https://docs.stripe.com/testing). To receive webhooks as well, install the
[Stripe CLI](https://docs.stripe.com/stripe-cli), run the command below, and put the `whsec_` secret it
prints in `STRIPE_WEBHOOK_SECRET`:

```bash
stripe listen --events payment_intent.succeeded --forward-to localhost:5001/api/payments/webhook
```

## Tests

```bash
npm test                   # website
npm run lint               # website and API
npm --prefix server test   # API
```

The API tests run against a temporary MongoDB, which is downloaded (about 900 MB) the first time. To use one you
already have, set `MONGOMS_SYSTEM_BINARY` to the path of its `mongod` program.

## Project layout

```
src/                website (React, Vite, Tailwind CSS)
  components/       shared pieces
  context/          login and cart state
  pages/            one file per page
server/             API (Express, Mongoose)
  controllers/      request handling
  middleware/       login checks and error responses
  models/           database schemas
  routes/           URLs and their Swagger docs
  tests/            API tests
```

## Known limits

- Stock is checked when an order is placed and again when payment starts, but not held in between. Two
  people paying for the last item at the same moment could both succeed.
- Refunds are made in the Stripe dashboard. Cancelling an order here does not refund it
  or put its items back in stock.
- The login token is kept in the browser's local storage, where injected scripts could read it. An
  `HttpOnly` cookie would be safer.
