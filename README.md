# GGGBBQ

End-to-end ordering platform for the GGGBBQ food truck. One Next.js app, three views:

- **`/`** — customer ordering (mobile-first, Stripe Checkout)
- **`/cashier`** — walk-up POS for staff
- **`/kitchen`** — live ticket queue (paid → preparing → ready → completed)

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind v4
- Stripe Checkout (cards + Apple Pay + Google Pay)
- Zustand for the customer cart (persisted in `localStorage`)
- Zod for API validation
- An in-memory order store (`src/lib/order-store.ts`) — swap with Postgres/Supabase when ready

## Quick start

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

You can place an order, advance it through the kitchen, and mark walk-ups paid at the cashier — all without configuring Stripe. Without `STRIPE_SECRET_KEY` set, checkout falls back to a dev path that skips the hosted Stripe page and routes you straight to the order status screen.

### Testing on a phone over your LAN

`npm run dev` (Next.js dev mode with Turbopack) **does not work** when accessed from another device on the same Wi-Fi — the page renders but JS never hydrates because the HMR websocket can't reach the device. You'll see the page but every button will be dead.

For phone testing, run the production server instead:

```bash
npm run build
npm run start -- -H 0.0.0.0
```

Then open `http://<your-laptop-LAN-IP>:3000` on the phone (e.g. `http://192.168.1.96:3000`). Find your laptop's IP with `ipconfig` (Windows) or `ifconfig` (mac/linux). Both devices must be on the same Wi-Fi.

## Wiring real payments

1. Create a Stripe account → grab keys at <https://dashboard.stripe.com/apikeys>. Start in test mode.
2. Copy `.env.example` to `.env.local` and fill in:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
3. For local webhook testing, install the Stripe CLI:
   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Copy the `whsec_...` it prints into `.env.local`.
4. Test card: `4242 4242 4242 4242`, any future date, any CVC.
5. To enable Apple Pay / Google Pay on production, **verify your domain** in Stripe (Settings → Payment methods → Apple Pay).

## Deploying

This is built for Vercel:

```bash
npx vercel
```

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in the Vercel project's environment variables. Point your Stripe webhook at `https://YOUR-DOMAIN/api/stripe/webhook`.

## Persistence (important)

The current order store is **in-memory** — it resets when the server restarts, and won't share state across multiple serverless instances. Fine for a single-truck demo on a always-on server. Before going to real production:

- Wire `src/lib/order-store.ts` to Supabase / Postgres / Redis.
- Use Supabase Realtime (or Pusher) instead of the 2.5s polling in `/kitchen`.
- Add staff auth (PIN code or Clerk) on `/cashier` and `/kitchen`.

The storage interface is intentionally narrow: `listOrders`, `getOrder`, `createOrder`, `updateOrderStatus`, `attachStripeSession`. Implement those against your DB and nothing else needs to change.

## Project layout

```
src/
  app/
    page.tsx              customer ordering page
    cashier/page.tsx      walk-up POS
    kitchen/page.tsx      live ticket queue
    order/[id]/           order status (auto-polls)
    api/
      orders/             GET list, POST create, PATCH status
      checkout/           Stripe session create
      stripe/webhook/     payment confirmation
  components/
    brand-mark.tsx
    ui/                   button, modal
    menu/                 item card, item modal (with modifiers)
    cart/                 cart sheet
  lib/
    types.ts              shared TS types
    menu.ts               seeded BBQ menu
    cart-store.ts         Zustand cart (client)
    order-store.ts        in-memory order store (server)
    stripe.ts             Stripe SDK wrapper
    format.ts             money / queue # / time formatters
    cn.ts                 Tailwind class merger
```

## Next steps (suggested)

- [ ] Replace in-memory store with Supabase + Realtime
- [ ] Staff PIN protection on `/cashier` and `/kitchen`
- [ ] SMS pickup notifications (Twilio) when an order moves to `ready`
- [ ] Daily sales report
- [ ] "Out of stock" toggles for menu items
- [ ] Photo uploads for menu items (replace emojis)
