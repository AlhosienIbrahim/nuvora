# Nuvora

A full-stack electronics store built with **Next.js, React, MongoDB and Stripe Checkout**. Customers can search the catalog in English or Arabic, order a product and follow its progress. Store managers can edit inventory and update fulfillment from a separate dashboard.

[Run locally](#run-locally) · [Order flow](#order-flow) · [Deployment guide](./DEPLOY.md) · [دليل التشغيل بالعربية](./NUVORA.md)

![Nuvora storefront with a MacBook and product navigation](docs/images/home.jpg)

## Explore the store

| Shopping assistant | Admin dashboard |
| --- | --- |
| ![A laptop search with a matching product](docs/images/chat.jpg) | ![Dashboard with store metrics and sample orders](docs/images/dashboard.jpg) |
| Try “earbuds under 100” or “عايز لابتوب تحت ١٠٠٠”. The assistant matches keywords and price limits against in-stock products. | Review recent purchases, edit product details and move paid orders through processing, shipping and delivery. |

Screenshots use sample data. The assistant uses catalog search rules and a small Arabic vocabulary. It does not require an external language service.

## Run locally

Use Node.js 24 and npm. On first launch, the local runner downloads a MongoDB binary and starts a single-node replica set for transactions.

```bash
git clone https://github.com/AlhosienIbrahim/nuvora.git
cd nuvora
npm ci
npm run local
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). A fresh installation includes twelve products and a local admin account. No Atlas or Stripe account is required for this walkthrough.

1. Register a customer account and select a product.
2. Choose **Place demo order · No charge**. Check **Orders** and **Notifications**.
3. In a separate browser profile, sign in using the generated local credentials in `~/.local/share/nuvora-local/admin.txt`. Keep that file private.
4. Open **Admin → Manage Orders**, update the status and refresh the customer's notifications.

Stop the server with Ctrl+C. The local database persists between runs. Leave Stripe keys unset for the local demo.

## Order flow

The [checkout route](./app/api/orders/checkout/route.js) reads the product price from MongoDB. Live Stripe checkout reserves one unit in a transaction. The order stores the original item details, so later catalog edits do not change the purchase record.

For Stripe Checkout, the [webhook](./app/api/webhook/route.js) verifies the signature. The [payment handler](./lib/payment.js) checks the session, order ID, amount and currency before marking a pending order paid. An expired checkout releases its reservation. Demo and Stripe sandbox orders leave stock unchanged and are excluded from revenue and fulfillment.

## Development

| Command | Purpose |
| --- | --- |
| `npm run local` | Start the isolated development store |
| `npm run dev` | Use your own MongoDB replica set and environment settings |
| `npm run lint` | Check the code with ESLint |
| `npm run test:security` | Build and run integration checks against a temporary local database |
| `npm run build:portfolio` | Validate deployment settings and build the portfolio version |

For a hosted database, copy [.env.example](./.env.example) to `.env.local` and supply a database URI and a unique random JWT secret of at least 32 characters. Keep credentials out of Git. The portfolio build requires a canonical HTTPS origin, disables local simulation and accepts either no payment keys or a Stripe test key and webhook secret. See the [deployment checklist](./DEPLOY.md) before publishing.

## Implementation

- **Interface** — Next.js App Router, React, Tailwind CSS and Lucide icons.
- **Data** — Mongoose models for products, users, orders, notifications and revoked sessions.
- **Access control** — HTTP-only session cookies, server-side role checks, origin checks on writes and database-backed request limits.
- **Photography** — [Product and cover image sources](./NUVORA.md#الصور-الفوتوغرافية).
