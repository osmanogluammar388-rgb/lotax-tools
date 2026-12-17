import crypto from "node:crypto";
import Iyzipay from "iyzipay";

const apiKey = process.env.IYZIPAY_API_KEY;
const secretKey = process.env.IYZIPAY_SECRET_KEY;
const uri = process.env.IYZIPAY_URI || "https://sandbox-api.iyzipay.com";
const siteUrl = (process.env.SITE_URL || "https://unique-mooncake-5e02a5.netlify.app").replace(/\/+$/, "");
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function signatureMatches(params, signature) {
  if (!signature || !secretKey) return false;
  const data = params.filter(Boolean).join(":");
  const expected = crypto.createHmac("sha256", secretKey).update(data).digest("hex");
  return expected === signature;
}

function redirect(durum, siparis = "") {
  const query = new URLSearchParams({ durum });
  if (siparis) query.set("siparis", siparis);
  return {
    statusCode: 302,
    headers: { Location: `${siteUrl}/odeme-sonucu/?${query.toString()}`, "Cache-Control": "no-store" },
    body: "",
  };
}

function retrieveCheckout(iyzipay, request) {
  return new Promise((resolve, reject) => {
    iyzipay.checkoutForm.retrieve(request, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

async function updateOrder(token, patch) {
  const response = await fetch(
    `${supabaseUrl}/rest/v1/orders?iyzico_token=eq.${encodeURIComponent(token)}`,
    {
      method: "PATCH",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(patch),
    },
  );
  if (!response.ok) throw new Error(`Sipariş güncellenemedi (${response.status}): ${await response.text()}`);
  const rows = await response.json();
  return rows[0];
}

export async function handler(event) {
  if (event.httpMethod === "GET") return redirect("bekleniyor");
  if (event.httpMethod !== "POST") return redirect("basarisiz");

  if (!apiKey || !secretKey || !supabaseUrl || !serviceKey) return redirect("basarisiz");

  let params;
  try {
    if (String(event.headers?.["content-type"] || "").includes("application/json")) {
      params = new URLSearchParams(JSON.parse(event.body || "{}"));
    } else {
      params = new URLSearchParams(event.body || "");
    }
  } catch {
    return redirect("basarisiz");
  }

  const token = params.get("token");
  const conversationId = params.get("conversationId");
  if (!token) return redirect("basarisiz");

  try {
    const iyzipay = new Iyzipay({ apiKey, secretKey, uri });
    const result = await retrieveCheckout(iyzipay, {
      locale: Iyzipay.LOCALE.TR,
      conversationId: conversationId || undefined,
      token,
    });

    // retrieve, kendi anahtarlarımızla iyzico sunucusuna yapıldığı için tek başına güvenlidir.
    // İmza kontrolü ek doğrulamadır; sipariş sırası değişebildiği için iki sırayı da deneriz.
    const signatureValid =
      signatureMatches([conversationId, token], result.signature) ||
      signatureMatches([token, conversationId], result.signature);

    const paid = result.status === "success" && result.paymentStatus === "SUCCESS";
    const patch = {
      payment_status: paid ? "paid" : "failed",
      status: paid ? "Ödeme alındı" : "Ödeme başarısız",
      iyzico_payment_id: result.paymentId || null,
      iyzico_signature_verified: signatureValid,
    };

    const order = await updateOrder(token, patch);
    return redirect(paid ? "basarili" : "basarisiz", order?.id ? String(order.id) : "");
  } catch (error) {
    console.error("iyzico callback hatası:", error);
    return redirect("basarisiz");
  }
}
