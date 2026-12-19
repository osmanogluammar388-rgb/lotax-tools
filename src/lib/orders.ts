import type { CartItem } from "./cart";

export interface OrderPayload {
  customer_name: string;
  phone: string;
  email?: string;
  address: string;
  identity_number?: string;
  note?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  coupon: string | null;
  payment_method: "shopier" | "transfer";
  payment_status: "paid" | "pending";
}

export interface OrderResult {
  id: string;
  mode: "supabase" | "demo";
}

const url = import.meta.env.PUBLIC_SUPABASE_URL;
const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

const DEMO_KEY = "lotax:demo-orders";
const configured = Boolean(url && key);

export function ordersConfigured() {
  return configured;
}

/** Siparişi Supabase'e yazar. Anahtarlar yoksa demo modunda tarayıcıya kaydeder. */
export async function submitOrder(order: OrderPayload): Promise<OrderResult> {
  if (configured) {
    const response = await fetch(`${url}/rest/v1/orders`, {
      method: "POST",
      headers: {
        apikey: key!,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Sipariş kaydedilemedi (${response.status}): ${detail.slice(0, 160)}`);
    }

    const rows: { id?: string | number }[] = await response.json();
    return { id: String(rows[0]?.id ?? Date.now()), mode: "supabase" };
  }

  // Demo modu: Supabase ayarlanana kadar siparişler tarayıcıda tutulur.
  const raw = window.localStorage.getItem(DEMO_KEY);
  let saved: unknown[] = [];
  try {
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) saved = parsed;
    }
  } catch {
    saved = [];
  }
  const id = `DEMO-${Date.now().toString().slice(-6)}`;
  window.localStorage.setItem(
    DEMO_KEY,
    JSON.stringify([...saved, { id, created_at: new Date().toISOString(), ...order }]),
  );
  return { id, mode: "demo" };
}
