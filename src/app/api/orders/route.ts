import { NextResponse } from "next/server";
import { z } from "zod";
import { createOrder, listOrders } from "@/lib/order-store";
import { TAX_RATE } from "@/lib/format";
import { cartSubtotal } from "@/lib/pricing";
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

const CreateSchema = z.object({
  items: z.array(ItemSchema).min(1),
  customerName: z.string().min(1).max(60).optional(),
  customerPhone: z.string().max(30).optional(),
  tipPercent: z.number().min(0).max(0.5).default(0),
  channel: z.enum(["online", "cashier"]),
  paymentMethod: z.enum(["stripe", "cash", "card_in_person"]).optional(),
  status: z.enum(["pending", "paid", "preparing"]).optional(),
});

export async function GET() {
  return NextResponse.json({ orders: listOrders() });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const items = parsed.data.items as CartItem[];
  const subtotal = cartSubtotal(items);
  const tax = Math.round(subtotal * TAX_RATE);
  const tip = Math.round(subtotal * parsed.data.tipPercent);
  const total = subtotal + tax + tip;

  const order = createOrder({
    items,
    subtotal,
    tax,
    tip,
    total,
    customerName: parsed.data.customerName,
    customerPhone: parsed.data.customerPhone,
    channel: parsed.data.channel,
    paymentMethod: parsed.data.paymentMethod,
    status: parsed.data.status,
  });

  return NextResponse.json({ order });
}
