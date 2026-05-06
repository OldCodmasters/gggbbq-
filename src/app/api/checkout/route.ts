import { NextResponse } from "next/server";
import { z } from "zod";
import { attachStripeSession, createOrder } from "@/lib/order-store";
import { TAX_RATE } from "@/lib/format";
import { cartSubtotal } from "@/lib/pricing";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import type { CartItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const ItemSchema = z.object({
  lineId: z.string(),
  itemId: z.string(),
  name: z.string(),
  basePrice: z.number().int().nonnegative(),
  quantity: z.number().int().positive(),
  modifiers: z.array(
    z.object({
      groupId: z.string(),
      groupName: z.string(),
      optionId: z.string(),
      optionName: z.string(),
      priceDelta: z.number().int(),
    }),
  ),
  notes: z.string().optional(),
});

const CheckoutSchema = z.object({
  items: z.array(ItemSchema).min(1),
  customerName: z.string().min(1).max(60).optional(),
  customerPhone: z.string().max(30).optional(),
  tipPercent: z.number().min(0).max(0.5).default(0),
});

function lineDescription(it: CartItem): string {
  const parts = it.modifiers.map((m) => m.optionName);
  if (it.notes) parts.push(`Note: ${it.notes}`);
  return parts.join(" · ");
}

function lineTotal(it: CartItem): number {
  const mods = it.modifiers.reduce((s, m) => s + m.priceDelta, 0);
  return it.basePrice + mods;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = CheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const items = parsed.data.items as CartItem[];
  const subtotal = cartSubtotal(items);
  const tax = Math.round(subtotal * TAX_RATE);
  const tip = Math.round(subtotal * parsed.data.tipPercent);
  const total = subtotal + tax + tip;

  // Create the order in "pending" state up-front so we have an ID
  // to thread through Stripe → success page.
  const order = createOrder({
    items,
    subtotal,
    tax,
    tip,
    total,
    customerName: parsed.data.customerName,
    customerPhone: parsed.data.customerPhone,
    channel: "online",
    paymentMethod: "stripe",
    status: "pending",
  });

  if (!isStripeConfigured()) {
    // Dev fallback: skip Stripe and pretend payment succeeded.
    return NextResponse.json({
      orderId: order.id,
      url: `/order/${order.id}?dev=1`,
      devMode: true,
    });
  }

  const origin = req.headers.get("origin") ?? new URL(req.url).origin;
  const stripe = getStripe();

  const lineItems = items.map((it) => ({
    quantity: it.quantity,
    price_data: {
      currency: "usd",
      unit_amount: lineTotal(it),
      product_data: {
        name: it.name,
        description: lineDescription(it) || undefined,
      },
    },
  }));
  if (tax > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: tax,
        product_data: { name: "Sales tax", description: undefined },
      },
    });
  }
  if (tip > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: tip,
        product_data: { name: "Tip", description: undefined },
      },
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"], // Apple Pay & Google Pay ride on "card" automatically when domain is verified
    line_items: lineItems,
    success_url: `${origin}/order/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?canceled=1`,
    metadata: { orderId: order.id },
    customer_email: undefined,
  });

  attachStripeSession(order.id, session.id);

  return NextResponse.json({ orderId: order.id, url: session.url });
}
