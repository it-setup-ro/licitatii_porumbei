import { Link } from "@/i18n/navigation";
import { Semn, type NumeSemn } from "./Semne";

/**
 * Hainele comune ale magazinului: banda de navigare de deasupra paginii unui
 * produs și banda de beneficii de sub listă.
 *
 * Clientul (modificari.docx, „ACTUALIZARE PAGINĂ PRODUS"): „păstrăm antetul și
 * meniul principal… categoria produsului deasupra titlului" și, la final,
 * „păstrarea aceleiași benzi de beneficii ca în pagina principală a
 * magazinului". De aceea cele două benzi stau într-un singur fișier: pagina
 * listei și pagina produsului le folosesc pe amândouă, deci nu se pot depărta
 * una de alta.
 */

/** Lățimea comună a paginilor de magazin — aceeași cu pagina porumbelului. */
export const SHOP_LAT = "mx-auto w-full max-w-[88rem] px-4";

function Sageata() {
  return (
    <span aria-hidden="true" className="text-white/40">
      ›
    </span>
  );
}

export function ShopBreadcrumb({
  homeLabel,
  productsLabel,
  categoryLabel,
  categoryHref,
  name,
}: {
  homeLabel: string;
  productsLabel: string;
  categoryLabel: string;
  categoryHref: string;
  name: string;
}) {
  return (
    <div className="bg-ink text-white">
      <nav
        className={`${SHOP_LAT} flex flex-wrap items-center gap-x-2 gap-y-1 py-2.5 text-sm`}
        data-testid="product-breadcrumb"
      >
        <Link href="/" aria-label={homeLabel} className="text-white/70 hover:text-white">
          <Semn name="acasa" size={16} />
        </Link>
        <Sageata />
        <Link href="/products" className="text-white/70 hover:text-white">
          {productsLabel}
        </Link>
        <Sageata />
        <Link href={categoryHref} className="text-white/70 hover:text-white">
          {categoryLabel}
        </Link>
        <Sageata />
        <span className="truncate font-semibold">{name}</span>
      </nav>
    </div>
  );
}

function Beneficiu({ label, semn, verde }: { label: string; semn: NumeSemn; verde?: boolean }) {
  return (
    <li className="flex items-center gap-3 bg-white px-4 py-4 text-sm font-semibold text-ink">
      <span className={verde ? "text-mark-green" : "text-wing-orange"} aria-hidden="true">
        <Semn name={semn} size={24} />
      </span>
      {label}
    </li>
  );
}

/**
 * Banda de beneficii cerută de client. Scrie numai ce face magazinul cu
 * adevărat — clientul: „afișarea acestor beneficii numai dacă informațiile
 * sunt reale și serviciile sunt disponibile" —, de aceea sunt patru etichete
 * scurte, fără cifre și fără promisiuni de termene.
 */
export function ShopBenefits({
  delivery,
  payment,
  quality,
  advice,
  className = "",
}: {
  delivery: string;
  payment: string;
  quality: string;
  advice: string;
  className?: string;
}) {
  return (
    <ul
      className={`grid gap-px overflow-hidden rounded-2xl border border-line-blue bg-line-blue/60 sm:grid-cols-2 lg:grid-cols-4 ${className}`}
      data-testid="shop-benefits"
    >
      <Beneficiu label={delivery} semn="camion" />
      <Beneficiu label={payment} semn="bifa" verde />
      <Beneficiu label={quality} semn="eticheta" verde />
      <Beneficiu label={advice} semn="oameni" />
    </ul>
  );
}
