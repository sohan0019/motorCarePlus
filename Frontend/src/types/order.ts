export type OrderStatus = "pending" | "paid" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed";
export type PaymentMethod = "cash_on_delivery" | "card_simulated" | "mobile_banking_simulated";
export type FulfilmentMethod = "pickup" | "delivery";

export type Payment = {
  id: number;
  order_id: number;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: string;
  transaction_ref: string | null;
  paid_at: string | null;
};

export type OrderItem = {
  id: number;
  product_id: number;
  product_name: string;
  image_url?: string | null;
  quantity: number;
  unit_price: string;
  line_total: string;
};

export type Order = {
  id: number;
  user_id: string;
  total_amount: string;
  fulfilment_method: FulfilmentMethod;
  delivery_address: string | null;
  order_status: OrderStatus;
  created_at: string;
  payment: Payment | null;
  items?: OrderItem[];
};

export type OrderPage = { data: Order[]; total: number; limit: number; offset: number };

export type CartItem = {
  id: number;
  product_id: number;
  name: string;
  image_url?: string | null;
  unit_price: string;
  quantity: number;
  line_total: string;
  stock: number;
  is_available: boolean;
};

export type Cart = {
  id: number | null;
  user_id: string;
  status: "active";
  items: CartItem[];
  item_count: number;
  total_amount: string;
};
