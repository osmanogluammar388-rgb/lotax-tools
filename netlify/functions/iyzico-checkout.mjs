import Iyzipay from "iyzipay";

const apiKey = process.env.IYZIPAY_API_KEY;
const secretKey = process.env.IYZIPAY_SECRET_KEY;
const uri = process.env.IYZIPAY_URI || "https://sandbox-api.iyzipay.com";
const siteUrl = (process.env.SITE_URL || "https://unique-mooncake-5e02a5.netlify.app").replace(/\/+$/, "");
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const responseHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

const respond = (statusCode, body) => ({
  statusCode,
  headers: responseHeaders,
  body: JSON.stringify(body),
});

const money = (value) => Number(value || 0).toFixed(2);

function normalizePhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  const local = digits.startsWith("90") && digits.length === 12 ? digits.slice(2) : digits.replace(/^0/, "");
  return `+90${local}`;
}

function splitName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  const name = parts.shift() || "Lotax";
  return { name, surname: parts.join(" ") || name };
}

function supabaseHeaders(json = false) {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...(json ? { "Content-Type": "application/json", Prefer: "return=representation" } : {}),
  };
}

async function insertPendingOrder(order) {
  const response = await fetch(`${supabaseUrl}/rest/v1/orders`, {
    method: "POST",
    headers: supabaseHeaders(true),
    body: JSON.stringify(order),
  });
  if (!response.ok) {
    throw new Error(`Sipariş kaydedilemedi (${response.status}): ${await response.text()}`);
  }
  const rows = await response.json();
  return rows[0];
}

async function patchOrder(id, patch) {
  const response = await fetch(`${supabaseUrl}/rest/v1/orders?id=eq.${id}`, {
    method: "PATCH",
    headers: supabaseHeaders(true),
    body: JSON.stringify(patch),
  });
  if (!response.ok) {
    throw new Error(`Sipariş güncellenemedi (${response.status}): ${await response.text()}`);
  }
}

function initializeCheckout(iyzipay, request) {
  return new Promise((resolve, reject) => {
    iyzipay.checkoutFormInitialize.create(request, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

export async function handler(event) {
  if (event.httpMethod !== "POST") return respond(405, { error: "Sadece POST isteği kabul edilir." });

  // Anahtarlar eksikse frontend demo akışına düşer; gizli anahtarlar asla tarayıcıya gitmez.
  if (!apiKey || !secretKey || !supabaseUrl || !serviceKey) {
    return respond(200, { configured: false });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return respond(400, { error: "Geçersiz istek gövdesi." });
  }

  const required = ["customer_name", "phone", "address", "email", "identity_number", "city"];
  if (required.some((field) => !String(payload[field] || "").trim())) {
    return respond(400, { error: "Ad soyad, telefon, e-posta, T.C. kimlik no, şehir ve adres zorunlu." });
  }
  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return respond(400, { error: "Sepet boş." });
  }
  const total = Number(payload.total);
  if (!Number.isFinite(total) || total <= 0) {
    return respond(400, { error: "Toplam tutar geçersiz." });
  }

  const { name, surname } = splitName(payload.customer_name);
  const buyerId = normalizePhone(payload.phone).replace(/\D/g, "") || "lotax-musteri";
  const conversationId = `lotax-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const basketId = `LOTAX-${Date.now()}`;
  const address = String(payload.address).trim();
  const city = String(payload.city).trim();
  const now = new Date().toISOString().slice(0, 19).replace("T", " ");

  const basketItems = payload.items.flatMap((item) => {
    const quantity = Math.max(1, Number(item.quantity) || 1);
    return Array.from({ length: quantity }, (_, index) => ({
      id: String(item.id),
      name: quantity > 1 ? `${item.name} (${index + 1}/${quantity})` : String(item.name),
      category1: item.category || "Hirdavat",
      itemType: Iyzipay.BASKET_ITEM_TYPE.PHYSICAL,
      price: money(item.price),
    }));
  });

  try {
    const pending = await insertPendingOrder({
      customer_name: String(payload.customer_name).trim(),
      phone: String(payload.phone).trim(),
      email: String(payload.email).trim(),
      identity_number: String(payload.identity_number).trim(),
      city,
      address,
      note: payload.note ? String(payload.note).trim() : null,
      items: payload.items,
      subtotal: Number(payload.subtotal) || total,
      discount: Number(payload.discount) || 0,
      total,
      coupon: payload.coupon || null,
      payment_method: "card",
      payment_status: "pending",
      status: "Ödeme bekleniyor",
      basket_id: basketId,
    });

    const iyzipay = new Iyzipay({ apiKey, secretKey, uri });
    const request = {
      locale: Iyzipay.LOCALE.TR,
      conversationId,
      price: money(payload.subtotal ?? total),
      paidPrice: money(total),
      currency: Iyzipay.CURRENCY.TRY,
      basketId,
      paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
      callbackUrl: `${siteUrl}/.netlify/functions/iyzico-callback`,
      enabledInstallments: [1, 2, 3, 6, 9],
      buyer: {
        id: buyerId,
        name,
        surname,
        identityNumber: String(payload.identity_number).replace(/\D/g, ""),
        email: String(payload.email).trim(),
        gsmNumber: normalizePhone(payload.phone),
        registrationDate: now,
        lastLoginDate: now,
        registrationAddress: address,
        city,
        country: "Turkey",
        ip: event.headers?.["x-nf-client-connection-ip"] || event.headers?.["x-forwarded-for"] || "85.34.78.112",
      },
      shippingAddress: {
        contactName: String(payload.customer_name).trim(),
        city,
        country: "Turkey",
        address,
      },
      billingAddress: {
        contactName: String(payload.customer_name).trim(),
        city,
        country: "Turkey",
        address,
      },
      basketItems,
    };

    const result = await initializeCheckout(iyzipay, request);
    if (result.status !== "success" || !result.token) {
      await patchOrder(pending.id, { status: "Ödeme başlatılamadı" });
      return respond(502, { error: result.errorMessage || "iyzico ödeme oturumu başlatılamadı." });
    }

    await patchOrder(pending.id, {
      iyzico_token: result.token,
      iyzico_conversation_id: conversationId,
    });

    return respond(200, {
      configured: true,
      orderId: pending.id,
      token: result.token,
      paymentPageUrl: result.paymentPageUrl || null,
    });
  } catch (error) {
    return respond(500, { error: error instanceof Error ? error.message : "Ödeme başlatılamadı." });
  }
}
