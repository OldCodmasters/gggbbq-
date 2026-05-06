import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { updateOrderStatus, getOrderByStripeSession } from "@/lib/order-store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "webhook_not_configured" }, { status: 500 });
  }
  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "missing_signature" }, { status: 400 });

  const raw = await req.text();
  const stripe = getStripe();

  let event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, secret);
  } catch (err) {
    return NextResponse.json(
      { error: "invalid_signature", detail: (err as Error).message },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as { id: string; metadata?: { orderId?: string } };
    const orderId = session.metadata?.orderId;
    if (orderId) {
      updateOrderStatus(orderId, "paid");
    } else {
      const order = getOrderByStripeSession(session.id);
      if (order) updateOrderStatus(order.id, "paid");
    }
  }

  return NextResponse.json({ received: true });
}
