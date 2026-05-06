"use client";

import * as React from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { formatMoney, formatQueueNumber, formatTimeAgo } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const COLUMNS: { key: OrderStatus; label: string; nextLabel?: string; nextStatus?: OrderStatus }[] = [
  { key: "paid", label: "New", nextLabel: "Start prep", nextStatus: "preparing" },
  { key: "preparing", label: "On the smoker", nextLabel: "Mark ready", nextStatus: "ready" },
  { key: "ready", label: "Ready", nextLabel: "Picked up", nextStatus: "completed" },
];

export default function KitchenPage() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [now, setNow] = React.useState(Date.now());

  const load = React.useCallback(async () => {
    const res = await fetch("/api/orders", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setOrders(data.orders);
  }, []);

  React.useEffect(() => {
    load();
    const id = setInterval(load, 2500);
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      clearInterval(id);
      clearInterval(t);
    };
  }, [load]);

  const advance = async (id: string, status: OrderStatus) => {
    setOrders((cur) => cur.map((o) => (o.id === id ? { ...o, status } : o)));
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  const byStatus = (s: OrderStatus) =>
    orders.filter((o) => o.status === s).sort((a, b) => a.createdAt - b.createdAt);

  return (
    <main className="min-h-screen">
      <header className="border-b border-line bg-bg-card">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandMark subtitle="Kitchen" />
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/cashier" className="px-3 py-1.5 rounded-lg hover:bg-line/50 text-ink">
              Cashier
            </Link>
            <Link href="/" className="px-3 py-1.5 rounded-lg hover:bg-line/50 text-ink">
              Customer
            </Link>
            <span className="text-ink-soft text-xs ml-2">live · 2.5s</span>
          </nav>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 sm:p-6">
        {COLUMNS.map((col) => {
          const list = byStatus(col.key);
          return (
            <section
              key={col.key}
              className="bg-bg-card rounded-2xl border border-line flex flex-col min-h-[60vh]"
            >
              <div className="px-5 py-4 border-b border-line flex items-center justify-between">
                <h2 className="font-display text-2xl text-ink">{col.label}</h2>
                <span className="text-sm text-ember font-semibold">{list.length}</span>
              </div>
              <div className="p-3 space-y-3 overflow-y-auto">
                {list.length === 0 && (
                  <div className="text-sm text-ink-soft text-center py-12">
                    Nothing here yet.
                  </div>
                )}
                {list.map((o) => (
                  <KitchenTicket
                    key={o.id}
                    order={o}
                    nowMs={now}
                    nextLabel={col.nextLabel}
                    onAdvance={() => col.nextStatus && advance(o.id, col.nextStatus)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

function KitchenTicket({
  order,
  nowMs,
  nextLabel,
  onAdvance,
}: {
  order: Order;
  nowMs: number;
  nextLabel?: string;
  onAdvance: () => void;
}) {
  const ageMin = Math.floor((nowMs - order.createdAt) / 60000);
  const urgent = order.status === "paid" && ageMin >= 8;
  return (
    <article
      className={
        "rounded-xl border p-3 bg-black/30 " +
        (urgent ? "border-ember bg-ember/10" : "border-line")
      }
    >
      <div className="flex items-baseline justify-between">
        <div className="font-display text-3xl text-ember">{formatQueueNumber(order.queueNumber)}</div>
        <div className="text-xs text-ink-soft">{formatTimeAgo(order.createdAt)}</div>
      </div>
      <div className="text-xs text-ink-soft mt-0.5">
        {order.channel === "online" ? "Online" : "Walk-up"}
        {order.customerName ? ` · ${order.customerName}` : ""}
      </div>
      <ul className="mt-3 space-y-1.5">
        {order.items.map((it) => (
          <li key={it.lineId} className="text-sm">
            <div className="text-ink">
              <span className="font-semibold text-ember">{it.quantity}×</span> {it.name}
            </div>
            {it.modifiers.length > 0 && (
              <div className="text-xs text-ink-soft pl-4">
                {it.modifiers.map((m) => m.optionName).join(" · ")}
              </div>
            )}
            {it.notes && (
              <div className="text-xs text-ember pl-4 italic">&ldquo;{it.notes}&rdquo;</div>
            )}
          </li>
        ))}
      </ul>
      {nextLabel && (
        <Button size="sm" className="w-full mt-3" onClick={onAdvance}>
          {nextLabel}
        </Button>
      )}
      <div className="text-[11px] text-ink-soft mt-2 text-right">
        Total {formatMoney(order.total)}
      </div>
    </article>
  );
}
