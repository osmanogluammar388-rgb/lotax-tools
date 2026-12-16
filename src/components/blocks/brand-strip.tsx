const brands = ["BOSCH", "MAKITA", "DeWALT", "STANLEY", "WÜRTH", "HILTI", "METABO", "KÄRCHER", "BOSCH", "MAKITA", "DeWALT", "STANLEY", "WÜRTH", "HILTI", "METABO", "KÄRCHER"];

export function BrandStrip() {
  return (
    <section className="border-y border-line bg-surface py-8">
      <div className="container-x">
        <p className="text-center text-[11px] font-bold tracking-[0.2em] text-muted uppercase">
          Resmî distribütörü olduğumuz markalar
        </p>
        <div className="mask-fade-x mt-6 overflow-hidden">
          <div className="flex w-max animate-marquee items-center gap-16">
            {brands.map((brand, index) => (
              <span
                key={`${brand}-${index}`}
                className="whitespace-nowrap text-xl font-black tracking-[0.12em] text-carbon/35 transition-colors hover:text-carbon/70"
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
