import content from "../content/coupons.json";
import site from "../content/site.json";

export interface Coupon {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minTotal: number;
  active: boolean;
  expires: string;
  description: string;
}

export const coupons: Coupon[] = content.coupons as Coupon[];
export const siteSettings = site;

export function findCoupon(rawCode: string): Coupon | undefined {
  const code = rawCode.trim().toLocaleUpperCase("tr-TR");
  return coupons.find((coupon) => coupon.code === code && coupon.active);
}

export function couponDiscount(coupon: Coupon, subtotal: number) {
  if (subtotal < coupon.minTotal) return 0;
  if (coupon.expires && new Date(`${coupon.expires}T23:59:59`) < new Date()) return 0;
  const raw = coupon.type === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;
  return Math.min(Math.round(raw), subtotal);
}

/** Kampanya kutusunda gösterilecek aktif kupon. */
export const featuredCoupon =
  coupons.find((coupon) => coupon.code === siteSettings.featuredCode && coupon.active) ??
  coupons.find((coupon) => coupon.active);
