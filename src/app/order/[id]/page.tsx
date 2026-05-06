import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { getOrder, updateOrderStatus } from "@/lib/order-store";
import { formatMoney, formatQueueNumber } from "@/lib/format";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { OrderStatusPoller } from "./poller";

type StatusInfo = { label: string; copy: string; tone: string };

const STATUS_MAP: Record<string, StatusInfo> = {
  pending: {
    label: "Awaiting payment",
    copy: "Hang tight — we're confirming your payment.",
    tone: "bg-bg-card border border-line",
  },
  paid: {
    label: "Order received",
    copy: "Payment confirmed. We're firing it up shortly.",
    tone: "bg-bg-card border border-gold/40",
  },
  preparing: {
    label: "On the smoker",
    copy: "Your order is being prepared.",
    tone: "bg-bg-card border border-ember/60",
  },
  ready: {
    label: "Ready for pickup!",
    copy: "Walk up to the truck — your number is being called.",
    tone: "bg-bg-card border border-leaf/60",
  },
  completed: {
    label: "Picked up",
    copy: "Thanks for eating with us. See you soon.",
    tone: "bg-bg-card border border-line",
  },
  cancelled: {
    label: "Cancelled",
    copy: "This order was cancelled.",
    tone: "bg-bg-card border border-ember/30",
  },
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ session_id?: string; dev?: string }>;
}) {
  const { id } = await params;
  const { session_id, dev } = await searchParams;

  let order = getOrder(id);
  if (!order) notFound();

  // If we came back from Stripe and the webhook hasn't fired yet, verify the session
  // server-side and mark paid. Idempotent.
  if (order.status === "pending" && session_id && isStripeConfigured()) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(session_id);
      if (session.payment_status === "paid" || session.status === "complete") {
        const updated = updateOrderStatus(id, "paid");
        if (updated) order = updated;
      }
    } catch {
      // ignore — kitchen will resolve manually if needed
    }
  } else if (order.status === "pending" && dev === "1") {
    const updated = updateOrderStatus(id, "paid");
    if (updated) order = updated;
  }

  const info = STATUS_MAP[order.status] ?? STATUS_MAP.pending;

  return (
    <main className="min-h-screen">
      <header className="border-b border-line">
        <div className="max-w-2xl mx-auto px-6 h-16 flex items-center justify-between">
          <BrandMark subtitle="Order status" />
          <Link href="/" className="text-sm text-ink-soft hover:text-ink">
            New order
          </Link>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-10">
        <OrderStatusPoller orderId={order.id} initialStatus={order.status} />

        <div className={"rounded-3xl p-8 text-center " + info.tone}>
          <div className="text-xs uppercase tracking-[0.2em] text-ember font-semibold">
            Your number
          </div>
          <div className="font-display text-7xl sm:text-8xl mt-2 text-ember">
            {formatQueueNumber(order.queueNumber)}
          </div>
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-line text-sm font-medium text-ink">
            <span className="w-2 h-2 rounded-full bg-ember animate-pulse" />
            {info.label}
          </div>
          <p className="mt-3 text-ink-soft max-w-sm mx-auto">{info.copy}</p>
        </div>

        <div className="mt-8 bg-bg-card rounded-2xl border border-line overflow-hidden">
          <div className="px-6 py-4 border-b border-line flex items-center justify-between">
            <h3 className="font-semibold text-ink">Order details</h3>
            {order.customerName && (
              <span className="text-sm text-ink-soft">For {order.customerName}</span>
            )}
          </div>
          <div className="px-6 py-4 space-y-3">
            {order.items.map((it) => (
              <div key={it.lineId} className="flex justify-between text-sm">
                <div>
                  <div className="text-ink">
                    <span className="font-medium text-ember">{it.quantity}×</span> {it.name}
                  </div>
                  {it.modifiers.length > 0 && (
                    <div className="text-xs text-ink-soft mt-0.5">
                      {it.modifiers.map((m) => m.optionName).join(" · ")}
                    </div>
                  )}
                </div>
                <div className="text-ink-soft">
                  {formatMoney(
                    (it.basePrice + it.modifiers.reduce((s, m) => s + m.priceDelta, 0)) *
                      it.quantity,
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 border-t border-line text-sm space-y-1">
            <div className="flex justify-between text-ink-soft">
              <span>Subtotal</span>
              <span>{formatMoney(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-soft">
              <span>Tax</span>
              <span>{formatMoney(order.tax)}</span>
            </div>
            {order.tip > 0 && (
              <div className="flex justify-between text-ink-soft">
                <span>Tip</span>
                <span>{formatMoney(order.tip)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold pt-1.5 border-t border-line text-ink">
              <span>Total</span>
              <span>{formatMoney(order.total)}</span>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-ink-soft mt-6">
          Save this page — refresh anytime to check status.
        </p>
      </div>
    </main>
  );
}
