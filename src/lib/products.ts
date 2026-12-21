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

export type CategoryKey = string;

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
  featured?: boolean;
}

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

export const products: Product[] = content.products as Product[];

export const categoryLabels: Record<string, string> = {
  all: "Tüm Ürünler",
  elektrikli: "Elektrikli El Aletleri",
  akulu: "Akülü El Aletleri",
  "el-aletleri": "El Aletleri",
  tornavida: "Tornavida Çeşitleri",
  boyaci: "Boyacı El Aletleri",
  "alci-siva": "Alçı ve Sıvacı El Aletleri",
  "yapi-kimyasal": "Yapı Kimyasalları",
  "oto-bakim": "Oto Bakım ve Temizlik",
  temizlik: "Temizlik Ekipmanları",
  "seramik-kesme": "Seramik Kesme Makineleri",
  "seramik-uygulama": "Seramik Uygulama Ekipmanları",
};

/** Sitede gerçekten ürünü olan kategoriler; Shopier'dan çekince otomatik güncellenir. */
export const categoryList = [...new Set(products.map((product) => product.category))];

export function categoryLabel(key: string): string {
  if (categoryLabels[key]) return categoryLabels[key];
  return key.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toLocaleUpperCase("tr-TR"));
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("tr-TR").format(value);
}
