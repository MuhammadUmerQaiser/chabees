# CHABEES

Storefront for CHABEES — hand-embroidered, Mughal-inspired oversized tees.
Built with Next.js 16, Tailwind CSS v4, motion, zustand and zod.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

## Before launch

Edit `src/config/site.ts` and replace every value marked `TODO`:
WhatsApp number, email, social links, **bank / Easypaisa / JazzCash account details**,
and the site URL (or set `NEXT_PUBLIC_SITE_URL`).

## How ordering works

1. Customer adds items (standard size or custom measurements) and checks out.
2. They get an order number and your account details on the confirmation page.
3. They transfer the money and tap **Send on WhatsApp** — the full order (items, sizes,
   measurements, address, total) arrives pre-filled in your WhatsApp.

There is no backend yet, so **orders reach you only through that WhatsApp/email message**.
Orders are also saved in the customer's own browser (“My orders”).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` / `npm run lint` | Checks |
| `npm run images` | Crop raw photos in `/images` into web images + metadata |

## Deploying

Deploy on Vercel (recommended — image optimisation works out of the box) or any
Node.js host with `npm run build && npm start`.

See `CLAUDE.md` for architecture and coding standards.
