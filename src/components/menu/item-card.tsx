"use client";

import { Plus } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

export function ItemCard({ item, onOpen }: { item: MenuItem; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group text-left w-full bg-bg-card rounded-2xl border border-line p-4 flex gap-4 hover:border-ember/60 hover:bg-bg-card/80 transition-all"
    >
      <div className="shrink-0 h-20 w-20 rounded-xl bg-black/40 border border-line flex items-center justify-center text-4xl">
        {item.emoji}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-[15px] leading-tight text-ink">{item.name}</h3>
              {item.popular && (
                <span className="text-[10px] uppercase tracking-wider font-semibold text-ember bg-ember/15 px-1.5 py-0.5 rounded">
                  Popular
                </span>
              )}
            </div>
            <p className="text-sm text-ink-soft mt-1 line-clamp-2">{item.description}</p>
          </div>
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="font-display text-xl text-ink">{formatMoney(item.price)}</span>
          <span className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-ember text-black group-hover:bg-ember-deep group-hover:text-white transition-colors">
            <Plus size={18} />
          </span>
        </div>
      </div>
    </button>
  );
}
