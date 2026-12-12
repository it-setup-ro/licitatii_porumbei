import { Link } from "@/i18n/navigation";
import AddToCartButton from "./AddToCartButton";

/**
 * Cardul unui produs din magazin, în cele două moduri cerute de client:
 * grilă (trei pe rând pe calculator) și listă (poza în stânga, informațiile
 * în dreapta).
 *
 * Clientul (modificari.docx): „fotografia produsului, afișată clar și la
 * dimensiune generoasă… categoria produsului, sub forma unei etichete
 * albastre… prețul în lei, evidențiat cu auriu… butonul «Adaugă în coș»".
 * Pozele stau în ramă cu `object-contain`: un sac de hrană fotografiat în
 * picioare n-are voie să fie tăiat ca să umple un dreptunghi —
 * „se va evita deformarea fotografiilor prin întindere sau comprimare".
 */
export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  desc: string | null;
  categoryLabel: string;
  priceLabel: string;
  equivLabel: string | null;
  stock: number;
  stockLabel: string;
  imageUrl: string | null;
};

const POZA_IMPLICITA = "/products/feed.svg";

/** Rândul cu disponibilitatea: verde în stoc, auriu stoc limitat, gri epuizat. */
function Stoc({ stock, label }: { stock: number; label: string }) {
  const culoare =
    stock <= 0 ? "bg-ink/30" : stock <= 3 ? "bg-wing-orange" : "bg-mark-green";
  const text = stock <= 0 ? "text-ink-soft" : stock <= 3 ? "text-wing-orange" : "text-mark-green";
  return (
    <p className={`flex items-center gap-2 text-xs font-semibold ${text}`}>
      <span className={`h-2 w-2 rounded-full ${culoare}`} aria-hidden="true" />
      {label}
    </p>
  );
}

function Pret({ priceLabel, equivLabel }: { priceLabel: string; equivLabel: string | null }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-display text-2xl font-bold text-wing-orange">{priceLabel}</span>
      {equivLabel && <span className="text-xs font-semibold text-ink-soft">{equivLabel}</span>}
    </p>
  );
}

export default function ProductCard({
  p,
  mode = "grid",
}: {
  p: ProductCardData;
  mode?: "grid" | "list";
}) {
  const eticheta = (
    <span className="w-fit rounded-full bg-wing-blue px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-white">
      {p.categoryLabel}
    </span>
  );

  // Legătura care acoperă cardul: clientul vrea să se intre pe produs atât de
  // pe poză, cât și de pe denumire. Trebuie să fie `z-10`, nu doar așezată
  // ultima: rama pozei e `relative`, deci pozitionată, și altfel desenează
  // poza peste legătură — clicul pe mijlocul cardului nu mai mergea nicăieri.
  // Butonul de coș stă deasupra legăturii (z-20).
  const legatura = (
    <Link
      href={`/products/${p.slug}`}
      aria-label={p.name}
      className="absolute inset-0 z-10 rounded-2xl focus-visible:ring-2 focus-visible:ring-wing-blue"
    />
  );

  if (mode === "list") {
    return (
      <article
        className="relative flex flex-col gap-4 rounded-2xl border border-line-blue bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:gap-6"
        data-testid="product-card"
      >
        {legatura}
        <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl bg-ivory-soft sm:h-40 sm:w-40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.imageUrl ?? POZA_IMPLICITA}
            alt={p.name}
            className="absolute inset-0 h-full w-full object-contain p-2"
          />
        </div>
        <div className="relative z-10 min-w-0 flex-1 pointer-events-none">
          {eticheta}
          <h2 className="font-display mt-2 text-lg font-bold leading-snug text-ink">{p.name}</h2>
          {p.desc && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{p.desc}</p>}
        </div>
        <div className="relative z-20 flex shrink-0 flex-col justify-center gap-2 sm:w-72 sm:items-end">
          <Pret priceLabel={p.priceLabel} equivLabel={p.equivLabel} />
          <Stoc stock={p.stock} label={p.stockLabel} />
          <div className="mt-1 w-full">
            <AddToCartButton productId={p.id} stock={p.stock} compact />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="relative flex flex-col overflow-hidden rounded-2xl border border-line-blue bg-white shadow-sm transition-shadow hover:shadow-md"
      data-testid="product-card"
    >
      {legatura}
      <div className="relative aspect-[4/3] bg-ivory-soft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.imageUrl ?? POZA_IMPLICITA}
          alt={p.name}
          className="absolute inset-0 h-full w-full object-contain p-3"
        />
        <span className="absolute start-3 top-3 rounded-full bg-wing-blue px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-white shadow-sm">
          {p.categoryLabel}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="font-display text-lg font-bold leading-snug text-ink">{p.name}</h2>
        {p.desc && <p className="line-clamp-2 text-sm text-ink-soft">{p.desc}</p>}
        <div className="mt-auto space-y-2 pt-2">
          <Pret priceLabel={p.priceLabel} equivLabel={p.equivLabel} />
          <Stoc stock={p.stock} label={p.stockLabel} />
          <div className="relative z-20">
            <AddToCartButton productId={p.id} stock={p.stock} compact />
          </div>
        </div>
      </div>
    </article>
  );
}
