"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Minus, Trash2 } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { ItemModal } from "@/components/menu/item-modal";
import { MENU, categories } from "@/lib/menu";
import { useCart, useCartHydrated } from "@/lib/cart-store";
import { cartSubtotal, lineSubtotal } from "@/lib/pricing";
import { formatMoney, formatQueueNumber, TAX_RATE } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

export default function CashierPage() {
  const hydrated = useCartHydrated();
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const customerName = useCart((s) => s.customerName);
  const setCustomer = useCart((s) => s.setCustomer);

  const [activeItem, setActiveItem] = React.useState<MenuItem | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [confirmation, setConfirmation] = React.useState<{
    queueNumber: number;
    total: number;
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const cats = categories();
  const visibleItems = hydrated ? items : [];
  const subtotal = cartSubtotal(visibleItems);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;

  const submit = async (paymentMethod: "cash" | "card_in_person") => {
    if (visibleItems.length === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          items: visibleItems,
          customerName: customerName.trim() || "Walk-up",
          channel: "cashier",
          paymentMethod,
          status: "paid",
          tipPercent: 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "Failed to create order");
      setConfirmation({ queueNumber: data.order.queueNumber, total: data.order.total });
      clear();
      setCustomer("", "");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-line bg-bg-card">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandMark subtitle="Cashier" />
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/kitchen" className="px-3 py-1.5 rounded-lg hover:bg-line/50 text-ink">
              Kitchen
            </Link>
            <Link href="/" className="px-3 py-1.5 rounded-lg hover:bg-line/50 text-ink">
              Customer
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex-1 grid lg:grid-cols-[1fr_400px] gap-0">
        <section className="overflow-y-auto p-4 sm:p-6">
          {cats.map((c) => (
            <div key={c} className="mb-8">
              <h2 className="font-display text-2xl mb-3 text-ink">{c}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MENU.filter((m) => m.category === c).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveItem(m)}
                    className="bg-bg-card border border-line rounded-xl p-3 text-left hover:border-ember/60 transition-all"
                  >
                    <div className="text-3xl mb-1">{m.emoji}</div>
                    <div className="font-medium text-sm leading-tight text-ink">{m.name}</div>
                    <div className="text-xs text-ember mt-1">{formatMoney(m.price)}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>

        <aside className="border-l border-line bg-bg-card flex flex-col max-h-[calc(100vh-4rem)] sticky top-16">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="font-display text-2xl text-ink">Current order</h2>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomer(e.target.value, "")}
              placeholder="Customer name (optional)"
              className="mt-2 w-full px-3 py-2 rounded-lg border border-line bg-black/40 text-sm focus:outline-none focus:border-ember/60"
            />
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3">
            {visibleItems.length === 0 ? (
              <div className="text-center text-ink-soft py-12 text-sm">
                Tap a menu item to start an order.
              </div>
            ) : (
              <div className="space-y-2">
                {visibleItems.map((it) => (
                  <div
                    key={it.lineId}
                    className="flex gap-2 items-start p-2 rounded-lg hover:bg-line/30"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium leading-tight text-ink">{it.name}</div>
                      {it.modifiers.length > 0 && (
                        <div className="text-[11px] text-ink-soft mt-0.5">
                          {it.modifiers.map((m) => m.optionName).join(" · ")}
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="flex items-center gap-1 border border-line rounded-full">
                          <button
                            type="button"
                            onClick={() => setQty(it.lineId, it.quantity - 1)}
                            className="h-6 w-6 rounded-full hover:bg-line/40 flex items-center justify-center text-ink"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="w-5 text-center text-xs font-medium text-ink">
                            {it.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(it.lineId, it.quantity + 1)}
                            className="h-6 w-6 rounded-full hover:bg-line/40 flex items-center justify-center text-ink"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(it.lineId)}
                          className="h-6 w-6 rounded-full text-ember hover:bg-ember/15 flex items-center justify-center"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-semibold whitespace-nowrap text-ink">
                      {formatMoney(lineSubtotal(it))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-line px-5 py-4 space-y-3">
            <div className="text-sm space-y-1">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-soft">
                <span>Tax</span>
                <span>{formatMoney(tax)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-1.5 border-t border-line text-ink">
                <span>Total</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>
            {error && <div className="text-sm text-ember">{error}</div>}
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="lg"
                variant="secondary"
                onClick={() => submit("cash")}
                disabled={submitting || visibleItems.length === 0}
              >
                Cash
              </Button>
              <Button
                size="lg"
                onClick={() => submit("card_in_person")}
                disabled={submitting || visibleItems.length === 0}
              >
                Card
              </Button>
            </div>
            {visibleItems.length > 0 && (
              <button
                type="button"
                onClick={() => clear()}
                className="w-full text-xs text-ink-soft hover:text-ember"
              >
                Clear order
              </button>
            )}
          </div>
        </aside>
      </div>

      <ItemModal item={activeItem} onClose={() => setActiveItem(null)} />

      {confirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="bg-bg-card border border-ember/40 rounded-3xl p-10 text-center max-w-sm w-full shadow-2xl">
            <div className="text-xs uppercase tracking-[0.2em] text-leaf font-semibold">
              Order accepted
            </div>
            <div className="font-display text-7xl mt-3 text-ember">
              {formatQueueNumber(confirmation.queueNumber)}
            </div>
            <div className="text-ink-soft mt-2">
              Charge {formatMoney(confirmation.total)} and hand the customer this number.
            </div>
            <Button
              size="lg"
              className="mt-6 w-full"
              onClick={() => setConfirmation(null)}
            >
              Next order
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
