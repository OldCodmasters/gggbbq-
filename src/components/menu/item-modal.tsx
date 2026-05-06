"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { useCart } from "@/lib/cart-store";
import type { MenuItem, ModifierGroup, ModifierOption } from "@/lib/types";

type Props = {
  item: MenuItem | null;
  onClose: () => void;
};

export function ItemModal({ item, onClose }: Props) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = React.useState(1);
  const [selected, setSelected] = React.useState<Record<string, string[]>>({});
  const [notes, setNotes] = React.useState("");

  React.useEffect(() => {
    if (!item) return;
    setQty(1);
    setNotes("");
    const init: Record<string, string[]> = {};
    for (const g of item.modifierGroups ?? []) {
      if (g.required && !g.multi && g.options[0]) init[g.id] = [g.options[0].id];
      else init[g.id] = [];
    }
    setSelected(init);
  }, [item]);

  if (!item) return null;

  const groups = item.modifierGroups ?? [];

  const toggle = (g: ModifierGroup, opt: ModifierOption) => {
    setSelected((cur) => {
      const list = cur[g.id] ?? [];
      if (g.multi) {
        return {
          ...cur,
          [g.id]: list.includes(opt.id) ? list.filter((x) => x !== opt.id) : [...list, opt.id],
        };
      }
      return { ...cur, [g.id]: [opt.id] };
    });
  };

  const modifierDelta = groups.reduce((sum, g) => {
    const ids = selected[g.id] ?? [];
    return sum + g.options.filter((o) => ids.includes(o.id)).reduce((s, o) => s + o.priceDelta, 0);
  }, 0);

  const linePrice = (item.price + modifierDelta) * qty;

  const allRequiredSatisfied = groups.every((g) => {
    if (!g.required) return true;
    return (selected[g.id] ?? []).length > 0;
  });

  const submit = () => {
    const mods = groups.flatMap((g) => {
      const ids = selected[g.id] ?? [];
      return g.options
        .filter((o) => ids.includes(o.id))
        .map((o) => ({
          groupId: g.id,
          groupName: g.name,
          optionId: o.id,
          optionName: o.name,
          priceDelta: o.priceDelta,
        }));
    });
    add({
      itemId: item.id,
      name: item.name,
      basePrice: item.price,
      quantity: qty,
      modifiers: mods,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal open={!!item} onClose={onClose}>
      <div className="overflow-y-auto">
        <div className="aspect-[16/8] bg-black/40 border-b border-line flex items-center justify-center text-7xl">
          {item.emoji}
        </div>
        <div className="px-6 py-5">
          <h2 className="font-display text-3xl text-ink">{item.name}</h2>
          <p className="text-ink-soft mt-1">{item.description}</p>

          {groups.map((g) => (
            <div key={g.id} className="mt-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-ember">
                  {g.name}
                </h3>
                <span className="text-xs text-ink-soft">
                  {g.required ? "Required" : "Optional"}
                  {g.multi ? " · pick any" : ""}
                </span>
              </div>
              <div className="mt-2 space-y-1.5">
                {g.options.map((o) => {
                  const checked = (selected[g.id] ?? []).includes(o.id);
                  return (
                    <label
                      key={o.id}
                      className={
                        "flex items-center gap-3 px-3 py-3 rounded-xl border cursor-pointer transition-colors " +
                        (checked
                          ? "bg-ember/10 border-ember/60"
                          : "border-line hover:border-ember/40")
                      }
                    >
                      <input
                        type={g.multi ? "checkbox" : "radio"}
                        name={g.id}
                        checked={checked}
                        onChange={() => toggle(g, o)}
                        className="accent-ember h-4 w-4"
                      />
                      <span className="flex-1 text-ink">{o.name}</span>
                      {o.priceDelta !== 0 && (
                        <span className="text-sm text-ink-soft">
                          {o.priceDelta > 0 ? "+" : ""}
                          {formatMoney(o.priceDelta)}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mt-6">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-ember">
              Special instructions
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="No onions, sauce on the side, etc."
              rows={2}
              className="mt-2 w-full px-3 py-2 rounded-xl border border-line bg-black/40 focus:outline-none focus:border-ember/60 text-sm resize-none"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-line px-6 py-4 flex items-center gap-3 bg-bg-card">
        <div className="flex items-center gap-2 border border-line rounded-full px-1 py-1">
          <button
            type="button"
            onClick={() => setQty(Math.max(1, qty - 1))}
            className="h-9 w-9 rounded-full hover:bg-line/40 flex items-center justify-center text-ink"
            aria-label="Decrease"
          >
            <Minus size={16} />
          </button>
          <span className="w-6 text-center font-semibold text-ink">{qty}</span>
          <button
            type="button"
            onClick={() => setQty(qty + 1)}
            className="h-9 w-9 rounded-full hover:bg-line/40 flex items-center justify-center text-ink"
            aria-label="Increase"
          >
            <Plus size={16} />
          </button>
        </div>
        <Button
          size="lg"
          className="flex-1"
          onClick={submit}
          disabled={!allRequiredSatisfied}
        >
          Add · {formatMoney(linePrice)}
        </Button>
      </div>
    </Modal>
  );
}
