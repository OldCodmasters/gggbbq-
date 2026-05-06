"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { ItemCard } from "@/components/menu/item-card";
import { ItemModal } from "@/components/menu/item-modal";
import { CartSheet } from "@/components/cart/cart-sheet";
import { useCart, useCartHydrated } from "@/lib/cart-store";
import { MENU, categories } from "@/lib/menu";
import type { MenuItem } from "@/lib/types";

export default function Home() {
  const hydrated = useCartHydrated();
  const items = useCart((s) => s.items);
  const cartCount = hydrated ? items.reduce((s, i) => s + i.quantity, 0) : 0;

  const [activeItem, setActiveItem] = React.useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = React.useState(false);
  const [activeCat, setActiveCat] = React.useState<string>(categories()[0]);

  const sectionsRef = React.useRef<Record<string, HTMLElement | null>>({});
  const cats = categories();

  const scrollToCat = (c: string) => {
    setActiveCat(c);
    const el = sectionsRef.current[c];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="pb-32">
      <header className="sticky top-0 z-30 bg-bg border-b border-line">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandMark />
          <Link
            href="/kitchen"
            className="text-xs text-ink-soft hover:text-ink hidden sm:inline"
          >
            Staff →
          </Link>
        </div>
      </header>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="rounded-3xl bg-char p-6 sm:p-10 relative overflow-hidden border border-line">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-15 text-[280px] leading-none flex items-center justify-end pr-4 select-none"
          >
            🔥
          </div>
          <div className="relative">
            <div className="text-xs uppercase tracking-[0.2em] text-ember mb-3 font-semibold">
              Today · open till 9pm
            </div>
            <h1 className="font-display text-5xl sm:text-7xl leading-[0.9] text-white">
              Brisket so good
              <br />
              <span className="text-ember">you&apos;ll talk to it.</span>
            </h1>
            <p className="mt-4 text-ink-soft max-w-md">
              Order ahead from your phone, walk up when your number&apos;s called.
              Pay with Apple Pay, Google Pay, or any card.
            </p>
          </div>
        </div>
      </section>

      <nav className="sticky top-16 z-20 bg-bg border-b border-line mt-6">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 overflow-x-auto no-scrollbar">
          <div className="flex gap-1 py-3">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => scrollToCat(c)}
                className={
                  "shrink-0 px-4 h-9 rounded-full text-sm font-medium transition-colors " +
                  (activeCat === c
                    ? "bg-ember text-black"
                    : "text-ink-soft hover:bg-line/50")
                }
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-2">
        {cats.map((c) => (
          <section
            key={c}
            ref={(el) => {
              sectionsRef.current[c] = el;
            }}
            className="pt-6 scroll-mt-32"
          >
            <h2 className="font-display text-3xl mb-3 text-ink">{c}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MENU.filter((m) => m.category === c).map((m) => (
                <ItemCard key={m.id} item={m} onOpen={() => setActiveItem(m)} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className={
          "fixed bottom-5 left-1/2 -translate-x-1/2 z-30 h-14 px-6 rounded-full bg-ember text-black font-semibold shadow-2xl shadow-ember/40 flex items-center gap-3 hover:bg-ember-deep active:translate-y-px transition-all " +
          (cartCount > 0 ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none")
        }
        aria-hidden={cartCount === 0}
      >
        <ShoppingBag size={20} />
        <span>View cart</span>
        <span className="bg-black/20 rounded-full px-2.5 py-0.5 text-sm">{cartCount}</span>
      </button>

      <ItemModal item={activeItem} onClose={() => setActiveItem(null)} />
      <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
    </main>
  );
}
