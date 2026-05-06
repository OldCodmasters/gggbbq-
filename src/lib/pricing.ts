import type { CartItem } from "./types";

export function lineSubtotal(item: CartItem): number {
  const mods = item.modifiers.reduce((sum, m) => sum + m.priceDelta, 0);
  return (item.basePrice + mods) * item.quantity;
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((s, i) => s + lineSubtotal(i), 0);
}
