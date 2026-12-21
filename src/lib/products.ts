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

export type CategoryKey =
  | "elektrikli"
  | "akulu"
  | "el-aletleri"
  | "tornavida"
  | "boyaci"
  | "alci-siva"
  | "yapi-kimyasal"
  | "oto-bakim"
  | "temizlik"
  | "seramik-kesme";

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

export const categoryLabels: Record<CategoryKey | "all", string> = {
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
};

export function formatPrice(value: number) {
  return new Intl.NumberFormat("tr-TR").format(value);
}
