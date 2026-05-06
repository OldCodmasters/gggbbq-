export type Money = number; // cents

export type ModifierGroup = {
  id: string;
  name: string;
  required: boolean;
  multi: boolean;
  options: ModifierOption[];
};

export type ModifierOption = {
  id: string;
  name: string;
  priceDelta: Money;
};

export type MenuItem = {
  id: string;
  category: string;
  name: string;
  description: string;
  price: Money;
  emoji: string;
  popular?: boolean;
  modifierGroups?: ModifierGroup[];
};

export type CartItem = {
  lineId: string;
  itemId: string;
  name: string;
  basePrice: Money;
  quantity: number;
  modifiers: { groupId: string; groupName: string; optionId: string; optionName: string; priceDelta: Money }[];
  notes?: string;
};

export type OrderStatus = "pending" | "paid" | "preparing" | "ready" | "completed" | "cancelled";

export type OrderChannel = "online" | "cashier";

export type Order = {
  id: string;
  queueNumber: number;
  status: OrderStatus;
  channel: OrderChannel;
  customerName?: string;
  customerPhone?: string;
  items: CartItem[];
  subtotal: Money;
  tax: Money;
  tip: Money;
  total: Money;
  paymentMethod?: "stripe" | "cash" | "card_in_person";
  stripeSessionId?: string;
  createdAt: number;
  updatedAt: number;
};
