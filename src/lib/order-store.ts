// In-memory order store for v1.
// Swap with Supabase / Postgres later — keep this same interface.
//
// Note: in dev, Next.js HMR re-evaluates modules. We stash on globalThis so
// orders persist across reloads within one process.

import { nanoid } from "nanoid";
import type { Order, OrderStatus } from "./types";

type Store = {
  orders: Map<string, Order>;
  nextQueueNumber: number;
  queueDay: string; // YYYY-MM-DD; resets daily
  listeners: Set<() => void>;
};

const g = globalThis as unknown as { __gggbbqStore?: Store };

function makeStore(): Store {
  return {
    orders: new Map(),
    nextQueueNumber: 1,
    queueDay: today(),
    listeners: new Set(),
  };
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function store(): Store {
  if (!g.__gggbbqStore) g.__gggbbqStore = makeStore();
  if (g.__gggbbqStore.queueDay !== today()) {
    g.__gggbbqStore.queueDay = today();
    g.__gggbbqStore.nextQueueNumber = 1;
  }
  return g.__gggbbqStore;
}

function notify() {
  for (const l of store().listeners) {
    try {
      l();
    } catch {}
  }
}

export function subscribe(fn: () => void): () => void {
  store().listeners.add(fn);
  return () => store().listeners.delete(fn);
}

export function listOrders(): Order[] {
  return Array.from(store().orders.values()).sort((a, b) => b.createdAt - a.createdAt);
}

export function getOrder(id: string): Order | undefined {
  return store().orders.get(id);
}

export function getOrderByStripeSession(sessionId: string): Order | undefined {
  for (const o of store().orders.values()) {
    if (o.stripeSessionId === sessionId) return o;
  }
  return undefined;
}

export type CreateOrderInput = Omit<
  Order,
  "id" | "queueNumber" | "createdAt" | "updatedAt" | "status"
> & { status?: OrderStatus };

export function createOrder(input: CreateOrderInput): Order {
  const s = store();
  const now = Date.now();
  const order: Order = {
    id: nanoid(10),
    queueNumber: s.nextQueueNumber++,
    status: input.status ?? "pending",
    channel: input.channel,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    items: input.items,
    subtotal: input.subtotal,
    tax: input.tax,
    tip: input.tip,
    total: input.total,
    paymentMethod: input.paymentMethod,
    stripeSessionId: input.stripeSessionId,
    createdAt: now,
    updatedAt: now,
  };
  s.orders.set(order.id, order);
  notify();
  return order;
}

export function updateOrderStatus(id: string, status: OrderStatus): Order | undefined {
  const s = store();
  const o = s.orders.get(id);
  if (!o) return undefined;
  o.status = status;
  o.updatedAt = Date.now();
  s.orders.set(id, o);
  notify();
  return o;
}

export function attachStripeSession(id: string, sessionId: string): void {
  const s = store();
  const o = s.orders.get(id);
  if (!o) return;
  o.stripeSessionId = sessionId;
  o.updatedAt = Date.now();
  s.orders.set(id, o);
  notify();
}
