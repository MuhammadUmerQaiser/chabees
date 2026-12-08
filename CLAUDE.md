@AGENTS.md

# CHABEES — project guide for Claude

E-commerce site for **CHABEES**, a Pakistani clothing brand selling hand-embroidered,
Mughal-inspired oversized tees. Static for now (no backend, no payment gateway):
customers order online and pay by **direct bank transfer / Easypaisa / JazzCash**,
then send the order + payment screenshot on WhatsApp.

## Stack
- **Next.js 16 (App Router, Turbopack)** with `cacheComponents` + `partialPrefetching`.
  This Next version has breaking changes — read `node_modules/next/dist/docs/` before
  using an unfamiliar API. Key gotchas already hit:
  - `params` is a `Promise` — `const { slug } = await params`.
  - Image `priority` is deprecated → use `preload` (+ `loading="eager"`).
  - `images.qualities` allowlist is required (we allow `75`, `90`).
  - `useSearchParams()` must be inside `<Suspense>`.
  - `new Date()` in a Server Component breaks prerendering → wrap in a `"use cache"` fn.
  - Visited pages stay mounted (hidden) via `<Activity>` → dialogs/flags must reset in a
    `useLayoutEffect` cleanup (see `components/ui/dialog.tsx`). Use `useId()` for DOM ids.
- **Tailwind CSS v4** — tokens in `src/app/globals.css` (`@theme`). No `tailwind.config`.
- **motion** (`motion/react`) — always `m.*` (LazyMotion strict), never `motion.*`.
- **zustand** (persisted stores) · **zod v4** (all validation) · **lucide-react** icons.

## Commands
```
npm run dev        # dev server
npm run build      # production build (must pass before finishing any task)
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run images     # re-crop /images → public/images/products + regenerate manifest
```
Always run `typecheck`, `lint` and `build` after changes.

## Structure
```
src/
  app/                 routes (thin — compose components, set metadata)
    (store)/           storefront routes — layout adds header/footer (StoreShell)
    admin/             login (public) + (panel)/ dashboard, orders, products, inventory,
                       categories, attributes, settings — own shell, noindex
    maintenance/       shown to shoppers when MAINTENANCE_MODE=on
  proxy.ts             (src/proxy.ts) admin auth guard + maintenance rewrite
  components/
    ui/                design-system primitives (Button, Field, Dialog, Badge, Price…)
    layout/            Header, Footer, MobileMenu, SearchDialog, Logo, StoreShell,
                       StatusHero (split layout for maintenance / 404 / future status pages)
    product/           ProductImage, ProductCard, Gallery, Purchase panel, Favourites
    cart/ checkout/    drawer, line items, totals, checkout form, order confirmation
    home/ shop/ size/  page-specific sections
    motion/            MotionProvider, Reveal / Stagger
    admin/             AdminShell, Panel/StatCard/table styles, managers, ProductForm, ImagePicker
    track/             TrackOrder form + OrderTimeline
    illustrations/     brand line-art SVGs (hoop, stitch, gears) — build new ones from parts.tsx
  config/              site.ts (brand, contact, BANK DETAILS, shipping, fees), navigation.ts
  data/                products.ts, size-chart.ts, content.ts (FAQ/policies), generated/
  services/            catalog.ts, orders.ts  ← the ONLY data-access layer (backend swap point)
  store/               zustand: cart, favorites, orders, admin (persisted), ui (transient)
  hooks/               use-cart, use-favorite, use-hydrated, use-copy-to-clipboard, use-scrolled
  lib/                 utils (cn, formatPrice), validation (zod), pricing, sizing, order, search
  types/               domain types (mirror the future API shape)
```

## Rules (non-negotiable)
**Reuse first.** Before writing UI, check `components/ui` and existing hooks. Never
duplicate button/field/dialog styles — extend the primitive (add a variant) instead.
Pages stay thin; logic lives in hooks/lib; data comes only through `services/`.

**Design.** Black & white base, antique gold accent. Use tokens only:
`ink, ink-soft, paper, bone, bone-dark, line, muted, gold, gold-light, gold-dark,
danger, success, whatsapp`. Never hard-code hex in components. Fonts: `font-display`
(Cormorant Garamond) for headings, `font-sans` (Manrope) for UI; `.eyebrow` for small
uppercase labels; `container-page` for page width. Animations: subtle, eased
(`--ease-luxe`), respect reduced motion (MotionConfig does this globally). Never hide
the LCP image with opacity animations. Clickable elements get `cursor: pointer` globally
(base layer in `globals.css`, since Tailwind v4 removes it from buttons) — use real
`<button>`/`<a>` elements so it applies; disabled controls show `not-allowed`.

**Images.** Always render product photos with `<ProductImage>` (next/image + blur
placeholder + contain/cover). Always pass an accurate `sizes`. Only the above-the-fold
hero/first image gets `preload`. Image data shape is `{ src, width, height, blurDataURL, alt }` —
a backend/CDN must return the same; add CDN hosts to `images.remotePatterns` AND the CSP
`img-src` in `next.config.ts`. New raw photos → add crops in `scripts/process-images.mjs`
and run `npm run images` (strips EXIF).

**Security.**
- Validate every input with zod schemas in `lib/validation.ts` (forms AND localStorage).
- Persisted stores validate on rehydrate and drop bad entries; prices are ALWAYS re-read
  from the catalogue, never from storage. A future backend must re-validate and re-price.
- No `dangerouslySetInnerHTML` except JSON-LD via `jsonLd()` (escapes `<`).
- External links: `target="_blank" rel="noopener noreferrer"` (use `ExternalButtonLink`).
- Never render `error.message` to users. Never collect card numbers/OTPs.
- Security headers + CSP live in `next.config.ts` — keep them when adding features.
- Secrets go in `.env.local` (gitignored), never in code. `NEXT_PUBLIC_*` is public.

**Accessibility.** Semantic HTML, labelled controls (`FieldShell` wires label/error/aria),
icon-only buttons need `label`, keyboard support, visible focus (gold outline), no
nested interactive elements (no buttons inside links).

**Hydration.** Persisted stores use `skipHydration`; `<StoreHydration>` loads them after
mount. Gate store-dependent UI with `useHydrated()` and show `Skeleton`s, not empty states.

## Business settings
Everything changeable lives in `src/config/site.ts`: WhatsApp number, email, socials,
bank/wallet accounts, shipping rates & free-shipping threshold, custom-sizing fee,
announcement bar. Values marked `TODO` are placeholders that must be replaced before launch.

## Adding a product
1. Put raw photos in `/images`, add crop boxes in `scripts/process-images.mjs`, `npm run images`.
2. Add an entry to `src/data/products.ts` using `img("<product>/<shot>", alt)`.
3. Build. Product page, sitemap, search and filters pick it up automatically.

## Logo
Not delivered yet — `components/layout/logo.tsx` renders a text wordmark and
`src/app/icon.svg` a placeholder favicon. Swap both when the logo arrives.

## Admin panel (/admin)
- **Auth:** single password. `ADMIN_PASSWORD` (≥10 chars) + `ADMIN_SESSION_SECRET` (≥32 chars)
  env vars — `.env.local` locally, Vercel env vars in production (see `.env.example`).
  Login is a Server Action (`app/admin/actions.ts`): constant-time compare, best-effort
  rate limit, HMAC-signed httpOnly/SameSite=Strict cookie, 8h. `src/proxy.ts` guards every
  `/admin/*` route — never add an admin route outside `app/admin/`. Admin pages are not
  linked from the store and send `noindex`.
- **STATIC MODE:** admin data (products, categories, attributes, stock) lives in the
  `chabees-admin` localStorage store, seeded from the catalogue and validated on rehydrate
  (`lib/admin/schemas.ts`). It does NOT change the live store; "Export JSON" hands it over.
  Admin order actions edit the orders store on that browser only. Always show
  `<StaticModeNotice>` on admin screens until the backend exists.
- **Dropdowns:** every dropdown uses `<Select>` (`components/ui/select.tsx`) — never a
  native `<select>`, so they all look the same. Pass `onCreate` (+ `noun`, `validateNew`)
  to show the inline "Add new …" row (embroidery, fabric, fit, category).
- **Maintenance:** `MAINTENANCE_MODE=on` env var → proxy rewrites the store to
  `/maintenance` (signed-in admin still sees the store). Redeploy after changing it.

## Order tracking (/track)
Order number only (`trackOrderSchema` — case/space-insensitive); `/track?id=…` auto-tracks.
Because the number alone unlocks the page, it must never show the address, phone or email,
and a backend endpoint must be rate-limited and return only the tracking fields.
Statuses and copy live in `ORDER_STATUSES` (types) + `orderStatusMeta`
(`components/checkout/order-status.tsx`); each change is appended to `order.history`.
Static mode: lookup runs against the browser's own orders (`services/orders.trackOrder`).

## Future backend
Replace function bodies in `src/services/catalog.ts` and `src/services/orders.ts`
(signatures stay), then swap the admin store actions for API calls (types in `src/types`
already match), move login rate-limiting to a shared store, image uploads to a CDN
(`lib/admin/image-upload.ts`), and maintenance mode to a DB flag. Every write must be
re-validated server-side with the same zod schemas. Orders currently live only in the
customer's browser + WhatsApp.
