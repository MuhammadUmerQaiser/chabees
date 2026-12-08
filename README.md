# CHABEES

Storefront for CHABEES — hand-embroidered, Mughal-inspired oversized tees.
Built with Next.js 16, Tailwind CSS v4, motion, zustand and zod.

## Getting started

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD + ADMIN_SESSION_SECRET
npm run dev                  # http://localhost:3000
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

Customers can follow their order at **/track** with just their order number.

## Admin panel

Go to **/admin** and sign in with `ADMIN_PASSWORD`. It is not linked anywhere on the
store and is hidden from search engines.

- **Dashboard:** orders to verify, revenue and low stock.
- **Orders:** change status, add courier tracking and private notes, and contact the customer.
- **Products:** add, edit and delete products, upload photos, set stock per size, and save as draft or active.
- **Inventory, Categories, Attributes:** manage stock and categories. Embroidery, fabric and fit dropdowns let you add a new option on the spot.
- **Photos:** the first photo is the cover — use **Set as cover** or the arrows to reorder.
- **Settings:** maintenance mode and low-stock alerts.

> **Static mode:** until a backend is connected, admin changes are saved in the
> browser you use and do not change the live store. Use **Products → Export JSON**
> to hand them over.

**Production setup (Vercel → Settings → Environment Variables):**
`ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (32+ random characters), and optionally
`MAINTENANCE_MODE=on` to close the store. Redeploy after changing any of these.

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
