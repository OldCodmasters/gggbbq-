"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2 } from "lucide-react";
import { formatMoney, TAX_RATE } from "@/lib/format";
import { useCart } from "@/lib/cart-store";
import { cartSubtotal, lineSubtotal } from "@/lib/pricing";

const TIP_OPTIONS = [
  { value: 0, label: "No tip" },
  { value: 0.1, label: "10%" },
  { value: 0.15, label: "15%" },
  { value: 0.2, label: "20%" },
];

export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const customerName = useCart((s) => s.customerName);
  const customerPhone = useCart((s) => s.customerPhone);
  const setCustomer = useCart((s) => s.setCustomer);
  const tipPercent = useCart((s) => s.tipPercent);
  const setTipPercent = useCart((s) => s.setTipPercent);
  const clear = useCart((s) => s.clear);

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const subtotal = cartSubtotal(items);
  const tax = Math.round(subtotal * TAX_RATE);
  const tip = Math.round(subtotal * tipPercent);
  const total = subtotal + tax + tip;

  const checkout = async () => {
    setError(null);
    if (!customerName.trim()) {
      setError("Please add your name so we can call your order.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          items,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim() || undefined,
          tipPercent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "Checkout failed");
      clear();
      window.location.href = data.url;
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Your order">
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {items.length === 0 ? (
          <div className="text-center py-12 text-ink-soft">
            <div className="text-5xl mb-3">🛒</div>
            <p>Cart&apos;s empty. Pick something tasty.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((it) => (
              <div key={it.lineId} className="flex gap-3 py-2">
                <div className="flex-1">
                  <div className="font-medium text-ink">{it.name}</div>
                  {it.modifiers.length > 0 && (
                    <div className="text-xs text-ink-soft mt-0.5">
                      {it.modifiers.map((m) => m.optionName).join(" · ")}
                    </div>
                  )}
                  {it.notes && (
                    <div className="text-xs text-ember/80 italic mt-0.5">&ldquo;{it.notes}&rdquo;</div>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1 border border-line rounded-full">
                      <button
                        type="button"
                        onClick={() => setQty(it.lineId, it.quantity - 1)}
                        className="h-7 w-7 rounded-full hover:bg-line/40 flex items-center justify-center text-ink"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-5 text-center text-sm font-medium text-ink">{it.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQty(it.lineId, it.quantity + 1)}
                        className="h-7 w-7 rounded-full hover:bg-line/40 flex items-center justify-center text-ink"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(it.lineId)}
                      className="h-7 w-7 rounded-full hover:bg-ember/15 text-ember flex items-center justify-center"
                      aria-label="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="font-semibold whitespace-nowrap text-ink">
                  {formatMoney(lineSubtotal(it))}
                </div>
              </div>
            ))}

            <div className="pt-4 mt-4 border-t border-line space-y-3">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-ember mb-1.5">
                  Name (for the order)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomer(e.target.value, customerPhone)}
                  placeholder="e.g. Amin"
                  className="w-full px-3 py-3 rounded-xl border border-line bg-black/40 focus:outline-none focus:border-ember/60"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-ember mb-1.5">
                  Phone (optional)
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomer(customerName, e.target.value)}
                  placeholder="(555) 123-4567"
                  className="w-full px-3 py-3 rounded-xl border border-line bg-black/40 focus:outline-none focus:border-ember/60"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-ember mb-1.5">
                  Tip the pitmaster
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {TIP_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTipPercent(opt.value)}
                      className={
                        "h-11 rounded-xl text-sm font-medium border transition-colors " +
                        (tipPercent === opt.value
                          ? "border-ember bg-ember/15 text-ember"
                          : "border-line text-ink hover:border-ember/40")
                      }
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="border-t border-line bg-bg-card px-6 py-4 space-y-3">
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-ink-soft">
              <span>Subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-soft">
              <span>Tax</span>
              <span>{formatMoney(tax)}</span>
            </div>
            {tip > 0 && (
              <div className="flex justify-between text-ink-soft">
                <span>Tip</span>
                <span>{formatMoney(tip)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-base pt-1.5 border-t border-line text-ink">
              <span>Total</span>
              <span>{formatMoney(total)}</span>
            </div>
          </div>
          {error && <div className="text-sm text-ember">{error}</div>}
          <Button size="lg" className="w-full" onClick={checkout} disabled={submitting}>
            {submitting ? "Redirecting…" : `Pay ${formatMoney(total)}`}
          </Button>
          <p className="text-[11px] text-center text-ink-soft">
            Secure checkout · Apple Pay & Google Pay supported
          </p>
        </div>
      )}
    </Modal>
  );
}
