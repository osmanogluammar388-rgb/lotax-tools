import { useEffect, useState, type FormEvent } from "react";
import {
  Check,
  CircleAlert,
  CreditCard,
  Landmark,
  LoaderCircle,
  LockKeyhole,
  Minus,
  PackageCheck,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Button } from "../ui/button";
import { cartCount, cartSubtotal, clearCart, removeFromCart, updateQuantity, useCart } from "../../lib/cart";
import { couponDiscount, findCoupon, siteSettings } from "../../lib/coupons";
import { ordersConfigured, submitOrder, type OrderResult } from "../../lib/orders";
import { formatPrice, productIcon } from "../../lib/products";
import { CART_OPEN_EVENT } from "../../lib/store";
import { cn } from "../../lib/utils";

type Stage = "cart" | "checkout" | "success";
type PaymentMethod = "shopier" | "transfer";

const paymentOptions: { key: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { key: "shopier", label: "Kart (Shopier)", icon: CreditCard },
  { key: "transfer", label: "Havale/EFT", icon: Landmark },
];

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>("cart");
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    note: "",
    email: "",
    identityNumber: "",
    city: "",
  });
  const [payment, setPayment] = useState<PaymentMethod>("shopier");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<OrderResult | null>(null);

  const items = useCart();
  const count = cartCount(items);
  const subtotal = cartSubtotal(items);
  const coupon = appliedCode ? findCoupon(appliedCode) : undefined;
  const discount = coupon ? couponDiscount(coupon, subtotal) : 0;
  const total = Math.max(0, subtotal - discount);
  const remainingForShipping = Math.max(0, siteSettings.freeShippingLimit - subtotal);

  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      setStage("cart");
      setError("");
      setCode("");
      setAppliedCode(null);
      setCouponMessage(null);
      setPayment("shopier");
      setCustomer({ name: "", phone: "", address: "", note: "", email: "", identityNumber: "", city: "" });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener(CART_OPEN_EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(CART_OPEN_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  function applyCoupon() {
    const found = findCoupon(code);
    if (!found) {
      setCouponMessage({ ok: false, text: "Bu kupon kodu geçersiz veya kapalı." });
      setAppliedCode(null);
      return;
    }
    if (subtotal < found.minTotal) {
      setCouponMessage({
        ok: false,
        text: `Bu kod için minimum sepet tutarı ${formatPrice(found.minTotal)} TL.`,
      });
      setAppliedCode(null);
      return;
    }
    setAppliedCode(found.code);
    setCode(found.code);
    setCouponMessage({ ok: true, text: `${found.code} uygulandı.` });
  }

  async function placeOrder(event: FormEvent) {
    event.preventDefault();
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address.trim()) {
      setError("Ad soyad, telefon ve adres zorunlu.");
      return;
    }
    if (payment === "transfer" && !customer.identityNumber.trim()) {
      setError("Havale/EFT için T.C. kimlik numarası zorunlu.");
      return;
    }
    if (payment === "shopier" && !customer.email.trim()) {
      setError("Kart ile ödeme için e-posta zorunlu.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const order = await submitOrder({
        customer_name: customer.name.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim() || undefined,
        address: customer.address.trim(),
        identity_number: customer.identityNumber.trim() || undefined,
        note: customer.note.trim() || undefined,
        items,
        subtotal,
        discount,
        total,
        coupon: appliedCode,
        payment_method: payment,
        payment_status: "pending",
      });
      setResult(order);

      const shopierBase = ((import.meta.env.PUBLIC_SHOPIER_PAYMENT_URL as string | undefined) || "").trim();
      if (payment === "shopier" && shopierBase) {
        let redirectUrl = "";
        try {
          const url = new URL(shopierBase);
          url.searchParams.set("platform_order_id", String(order.id));
          url.searchParams.set("amount", String(total));
          redirectUrl = url.toString();
        } catch {
          // Geçersiz URL ise sipariş kaydı korunur, kullanıcı başarı ekranında bilgilendirilir.
          redirectUrl = "";
        }
        clearCart();
        setAppliedCode(null);
        setCode("");
        setCustomer({ name: "", phone: "", address: "", note: "", email: "", identityNumber: "", city: "" });
        if (redirectUrl) {
          window.location.href = redirectUrl;
          return;
        }
        setStage("success");
        return;
      }

      clearCart();
      setAppliedCode(null);
      setCode("");
      setCustomer({ name: "", phone: "", address: "", note: "", email: "", identityNumber: "", city: "" });
      setStage("success");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sipariş gönderilemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Sepet">
      <button
        type="button"
        aria-label="Sepeti kapat"
        onClick={() => setOpen(false)}
        className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
      />

      <aside className="absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-peach text-brand">
              <ShoppingBag className="size-5" />
            </span>
            <div>
              <p className="text-base font-extrabold text-ink">
                {stage === "success" ? "Sipariş alındı" : stage === "checkout" ? "Sipariş bilgileri" : "Sepetim"}
              </p>
              <p className="text-xs text-muted">
                {stage === "success" ? "Teşekkürler!" : `${count} ürün · ${formatPrice(subtotal)} TL`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Kapat"
            className="grid size-9 place-items-center rounded-lg border border-line text-body hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>

        {stage === "success" ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-success/10 text-success">
              <PackageCheck className="size-10" />
            </span>
            <h2 className="mt-6 text-xl font-extrabold text-ink">Siparişiniz kaydedildi</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              Sipariş numaranız <span className="font-bold text-ink">{result?.id}</span>.
              {result?.mode === "demo"
                ? " Supabase ayarlanmadığı için sipariş demo modunda kaydedildi."
                : " Siparişiniz Supabase'e gönderildi."}
            </p>
                        <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-xs text-body">
              <CreditCard className="size-4 text-brand" />
              {payment === "shopier"
                ? (((import.meta.env.PUBLIC_SHOPIER_PAYMENT_URL as string | undefined) || "").trim()
                    ? "Sipariş alındı. Shopier ödeme sayfasına yönlendirildiniz."
                    : "Sipariş alındı. Shopier ödeme bağlantısı tanımlanınca ödeme linki iletilecek.")
                : "Havale/EFT seçildi. Ödeme bilgisi onay sonrası iletilecek."}
            </p>
            <Button className="mt-7 w-full" onClick={() => setOpen(false)}>
              Alışverişe devam et
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="size-12 text-line" />
                  <p className="mt-4 font-bold text-ink">Sepetiniz boş</p>
                  <p className="mt-1 text-sm text-body">Ürünleri keşfedip sepetinizi doldurun.</p>
                  <Button variant="outline" className="mt-5" onClick={() => setOpen(false)}>
                    Ürünlere göz at
                  </Button>
                </div>
              ) : stage === "cart" ? (
                <div className="space-y-3">
                  {items.map((item) => {
                    const Icon = productIcon(item.icon);
                    return (
                      <div key={item.id} className="flex gap-3 rounded-xl border border-line p-3">
                        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface">
                          {item.image ? (
                            <img src={item.image} alt={item.name} loading="lazy" className="size-full object-contain" />
                          ) : (
                            <Icon className="size-8 text-brand" strokeWidth={1.5} />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold tracking-wide text-muted uppercase">{item.brand}</p>
                          <p className="line-clamp-2 text-xs leading-snug font-semibold text-ink">{item.name}</p>
                          <p className="mt-1 text-sm font-extrabold text-ink">{formatPrice(item.price)} TL</p>
                          <div className="mt-2 flex items-center gap-2">
                            <div className="flex items-center rounded-lg border border-line">
                              <button
                                type="button"
                                aria-label="Adedi azalt"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="grid size-7 place-items-center text-body hover:text-brand"
                              >
                                <Minus className="size-3.5" />
                              </button>
                              <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                              <button
                                type="button"
                                aria-label="Adedi artır"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="grid size-7 place-items-center text-body hover:text-brand"
                              >
                                <Plus className="size-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              aria-label="Ürünü kaldır"
                              onClick={() => removeFromCart(item.id)}
                              className="grid size-7 place-items-center rounded-lg text-muted hover:bg-peach hover:text-sale"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <div className="rounded-xl border border-line bg-surface/60 p-4">
                    <label className="flex items-center gap-2 text-xs font-bold text-ink" htmlFor="kupon">
                      <Tag className="size-4 text-brand" /> İndirim kodu
                    </label>
                    <div className="mt-2 flex gap-2">
                      <input
                        id="kupon"
                        value={code}
                        onChange={(event) => setCode(event.target.value.toLocaleUpperCase("tr-TR"))}
                        placeholder="Örn. LOTAX10"
                        className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-sm uppercase outline-none focus:border-brand"
                      />
                      <Button variant="dark" size="sm" onClick={applyCoupon}>Uygula</Button>
                    </div>
                    {couponMessage && (
                      <p className={cn("mt-2 flex items-center gap-1.5 text-xs", couponMessage.ok ? "text-success" : "text-sale")}>
                        {couponMessage.ok ? <Check className="size-3.5" /> : <CircleAlert className="size-3.5" />}
                        {couponMessage.text}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-peach px-4 py-3 text-xs text-body">
                    <Truck className="size-4 shrink-0 text-brand" />
                    {remainingForShipping > 0
                      ? `Ücretsiz kargaya ${formatPrice(remainingForShipping)} TL kaldı.`
                      : "Ücretsiz kargo kazandınız!"}
                  </div>
                </div>
              ) : (
                <form id="siparis-formu" onSubmit={placeOrder} className="space-y-4">
                  <div>
                    <label htmlFor="musteri" className="text-xs font-bold text-ink">Ad soyad</label>
                    <input
                      id="musteri"
                      value={customer.name}
                      onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
                      placeholder="Adınız ve soyadınız"
                      className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label htmlFor="telefon" className="text-xs font-bold text-ink">Telefon</label>
                    <input
                      id="telefon"
                      type="tel"
                      value={customer.phone}
                      onChange={(event) => setCustomer({ ...customer, phone: event.target.value })}
                      placeholder="05xx xxx xx xx"
                      className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label htmlFor="adres" className="text-xs font-bold text-ink">Teslimat adresi</label>
                    <textarea
                      id="adres"
                      rows={3}
                      value={customer.address}
                      onChange={(event) => setCustomer({ ...customer, address: event.target.value })}
                      placeholder="Mahalle, sokak, no, ilçe / şehir"
                      className="mt-1.5 w-full rounded-lg border border-line px-3 py-2.5 text-sm outline-none focus:border-brand"
                    />
                  </div>
                  {payment === "transfer" && (
                    <div>
                      <label htmlFor="kimlik" className="text-xs font-bold text-ink">T.C. Kimlik No</label>
                      <input
                        id="kimlik"
                        inputMode="numeric"
                        value={customer.identityNumber}
                        onChange={(event) => setCustomer({ ...customer, identityNumber: event.target.value })}
                        placeholder="11 haneli"
                        className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
                      />
                    </div>
                  )}
                  <div>
                    <label htmlFor="not" className="text-xs font-bold text-ink">Sipariş notu (isteğe bağlı)</label>
                    <input
                      id="not"
                      value={customer.note}
                      onChange={(event) => setCustomer({ ...customer, note: event.target.value })}
                      placeholder="Kurye notu vb."
                      className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
                    />
                  </div>

                  {payment === "shopier" && (
                    <div>
                      <label htmlFor="email" className="text-xs font-bold text-ink">E-posta</label>
                      <input
                        id="email"
                        type="email"
                        required
                        value={customer.email}
                        onChange={(event) => setCustomer({ ...customer, email: event.target.value })}
                        placeholder="ornek@eposta.com"
                        className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
                      />
                      <p className="mt-1.5 text-[11px] text-muted">Sipariş ve Shopier ödeme bağlantısı için gerekli.</p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-bold text-ink">Ödeme yöntemi</p>
                    <div
                      className="mt-2 grid gap-2"
                      style={{ gridTemplateColumns: `repeat(${paymentOptions.length}, minmax(0, 1fr))` }}
                    >
                      {paymentOptions.map(({ key, label, icon: Icon }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => { setPayment(key); setError(""); }}
                          className={cn(
                            "flex h-16 flex-col items-center justify-center gap-1 rounded-xl border text-[11px] font-semibold transition-colors",
                            payment === key
                              ? "border-brand bg-peach text-brand"
                              : "border-line text-body hover:border-brand hover:text-brand",
                          )}
                        >
                          <Icon className="size-5" /> {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {payment === "shopier" && (
                    <div className="flex items-start gap-3 rounded-xl border border-line bg-surface/60 p-4 text-xs text-body">
                      <LockKeyhole className="mt-0.5 size-5 shrink-0 text-brand" />
                      <p>
                        Siparişiniz kaydedildikten sonra <b className="text-ink">Shopier güvenli ödeme sayfasına</b> yönlendirilirsiniz. Kart bilgileri sitemize hiç gelmez.
                      </p>
                    </div>
                  )}

                  {payment === "transfer" && (
                    <div className="flex items-start gap-3 rounded-xl border border-line bg-peach p-4 text-xs text-body">
                      <Landmark className="size-5 shrink-0 text-brand" />
                      <p>Havale/EFT: ödeme bilgileri sipariş onayından sonra iletilir. Siparişiniz <b className="text-ink">onay bekliyor</b> olarak kaydedilir.</p>
                    </div>
                  )}

                  <div className="rounded-xl border border-line bg-surface/60 p-4 text-xs">
                    <div className="flex justify-between text-body"><span>Ara toplam</span><span>{formatPrice(subtotal)} TL</span></div>
                    {discount > 0 && (
                      <div className="mt-1.5 flex justify-between font-semibold text-success"><span>İndirim ({appliedCode})</span><span>-{formatPrice(discount)} TL</span></div>
                    )}
                    <div className="mt-2 flex justify-between border-t border-line pt-2 text-sm font-extrabold text-ink"><span>Toplam</span><span>{formatPrice(total)} TL</span></div>
                  </div>

                  {error && (
                    <p className="flex items-center gap-1.5 text-xs text-sale"><CircleAlert className="size-4" />{error}</p>
                  )}
                  {!ordersConfigured() && (
                    <p className="text-[11px] leading-relaxed text-muted">
                      Demo modu: Supabase anahtarları eklenene kadar siparişler yalnızca bu tarayıcıda saklanır.
                    </p>
                  )}
                </form>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-line bg-white px-5 py-4">
                {stage === "cart" ? (
                  <>
                    <div className="flex items-center justify-between text-sm text-body">
                      <span>Ara toplam</span>
                      <span>{formatPrice(subtotal)} TL</span>
                    </div>
                    {discount > 0 && (
                      <div className="mt-1.5 flex items-center justify-between text-sm font-semibold text-success">
                        <span>İndirim ({appliedCode})</span>
                        <span>-{formatPrice(discount)} TL</span>
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-sm font-bold text-ink">Toplam</span>
                      <span className="text-2xl font-extrabold text-ink">{formatPrice(total)} TL</span>
                    </div>
                    <Button className="mt-4 w-full" size="lg" onClick={() => setStage("checkout")}>
                      Siparişi tamamla
                    </Button>
                    <button
                      type="button"
                      onClick={() => setStage("cart")}
                      className={cn("mt-2 w-full text-center text-xs text-muted hover:text-ink", stage === "cart" && "invisible")}
                    >
                      Sepete dön
                    </button>
                  </>
                ) : (
                  <>
                    <Button
                      type="submit"
                      form="siparis-formu"
                      className="w-full"
                      size="lg"
                      disabled={submitting}
                    >
                      {submitting ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}
                      {submitting
                        ? "İşleniyor..."
                        : payment === "shopier"
                          ? `Siparişi ver ve öde · ${formatPrice(total)} TL`
                          : `Siparişi gönder · ${formatPrice(total)} TL`}
                    </Button>
                    <button
                      type="button"
                      onClick={() => { setStage("cart"); setError(""); }}
                      className="mt-2 w-full text-center text-xs text-muted hover:text-ink"
                    >
                      Sepete dön
                    </button>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
