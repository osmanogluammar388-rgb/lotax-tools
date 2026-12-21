import { products } from "../../lib/products";

const uniqueBrands = [...new Set(products.map((product) => product.brand).filter(Boolean))];
const brands = uniqueBrands.length > 0 ? uniqueBrands : ["SGS", "Lotax", "Fixed"];

export function BrandStrip() {
  return (
    <section className="border-y border-line bg-surface py-8">
      <div className="container-x">
        <p className="text-center text-[11px] font-bold tracking-[0.2em] text-muted uppercase">
          Resmî distribütörü olduğumuz markalar
        </p>
        <div className="mask-fade-x mt-6 overflow-hidden">
          <div className="flex w-max animate-marquee items-center gap-16">
            {[...brands, ...brands].map((brand, index) => (
              <span
                key={`${brand}-${index}`}
                className="whitespace-nowrap text-xl font-black tracking-[0.12em] text-muted/70 transition-colors hover:text-ink/70"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
