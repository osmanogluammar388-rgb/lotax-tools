import {
  Disc,
  Drill,
  Hammer,
  PaintBucket,
  Package,
  PlugZap,
  Ruler,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import content from "../content/products.json";

export type CategoryKey = "elektrikli" | "el" | "baglanti" | "boya" | "olcum" | "temizlik";

export interface Product {
  id: number;
  brand: string;
  name: string;
  category: CategoryKey;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  icon: string;
  image?: string;
  shopierUrl?: string;
  description?: string;
  stock: "in" | "low";
  badge?: { label: string; tone: "sale" | "warning" | "info" | "brand" };
  warranty?: boolean;
}

/** Decap CMS'den gelen ikon adını Lucide bileşenine çevirir. */
const iconMap: Record<string, LucideIcon> = {
  drill: Drill,
  hammer: Hammer,
  wrench: Wrench,
  disc: Disc,
  ruler: Ruler,
  paint: PaintBucket,
  plug: PlugZap,
};

export function productIcon(name: string): LucideIcon {
  return iconMap[name] ?? Package;
}

/** CMS tarafından yazılan JSON, çalışma zamanında bu listeye dönüşür. */
export const products: Product[] = content.products as Product[];

export const categoryLabels: Record<CategoryKey | "all", string> = {
  all: "Tüm Ürünler",
  elektrikli: "Elektrikli Aletler",
  el: "El Aletleri",
  baglanti: "Bağlantı & Sabitleme",
  boya: "Boya & Kimyasal",
  olcum: "Ölçüm & Seviye",
  temizlik: "Temizlik & Bakım",
};

export function formatPrice(value: number) {
  return new Intl.NumberFormat("tr-TR").format(value);
}
