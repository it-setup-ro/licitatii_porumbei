import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Countdown from "./Countdown";
import { intlLocale, pick } from "@/lib/locales";
import { platformFormat } from "@/lib/platform-time";

/**
 * Cardul unei licitații de crescător, pe pagina „Licitații".
 *
 * Clientul: acolo vrea doar intrările spre licitațiile crescătorilor, cu poză —
 * porumbeii se văd abia după ce intri. Loturile aceluiași crescător au ore
 * diferite, de aceea pe card scrie ce se întâmplă prima dată („primul lot"),
 * iar ora fiecărui lot se vede înăuntru.
 */

export type SaleCardData = {
  slug: string;
  titleRo: string;
  titleEn: string;
  breederName: string;
  breederPlace: string | null;
  imageUrl: string | null;
  lotCount: number;
  pigeonCount: number;
  status: "LIVE" | "SCHEDULED" | "CLOSED";
  /** începutul cel mai apropiat, finalul cel mai apropiat sau ultimul final */
  nextAt: Date;
  /** ultimul final al licitației — pentru perioada scrisă pe cardurile viitoare */
  lastAt: Date;
  /** loturile nu se închid la aceeași oră: atunci scriem „primul lot" */
  moreThanOneTime: boolean;
};

/** `mare` = un rand pe ecran, in pagina „Licitatii" (cererea clientului). */
export default async function SaleCard({
  sale,
  mare = false,
}: {
  sale: SaleCardData;
  mare?: boolean;
}) {
  const t = await getTranslations("sales");
  const ta = await getTranslations("auction");
  const locale = await getLocale();
  const title = pick(locale, sale.titleRo, sale.titleEn);

  const when = platformFormat(intlLocale(locale), {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  const badge =
    sale.status === "LIVE"
      ? { label: t("statusLIVE"), cls: "bg-wing-red text-white" }
      : sale.status === "SCHEDULED"
        ? { label: t("statusUPCOMING"), cls: "bg-wing-orange text-white" }
        : { label: t("statusCLOSED"), cls: "bg-ink/75 text-ivory" };

  // licitație care n-a început: perioada întreagă, fără numărul de porumbei
  const viitoare = sale.status === "SCHEDULED";

  const eticheta =
    sale.status === "SCHEDULED"
      ? sale.moreThanOneTime
        ? t("firstLotStartsIn")
        : t("startsIn")
      : sale.moreThanOneTime
        ? t("firstLotEndsIn")
        : t("endsIn");

  return (
    <Link
      href={`/sales/${sale.slug}`}
      data-testid="sale-card"
      className={`card-hover overflow-hidden rounded-2xl border border-line-blue bg-white ${
        // pe calculator cardul nu mai creste in inaltime: ramane la forma lui,
        // altfel poza pluteste intr-o rama goala (vezi AuctionCard)
        mare ? "flex flex-col sm:min-h-[72vh] lg:min-h-0" : "block"
      }`}
    >
      <div className={`relative bg-white ${mare ? "aspect-[16/9] sm:aspect-auto sm:flex-1 lg:aspect-[16/9] lg:flex-none" : "aspect-[16/9]"}`}>
        {sale.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={sale.imageUrl} alt={sale.breederName} className="h-full w-full object-cover" />
        ) : (
          <div className="wing-gradient h-full w-full opacity-70" aria-hidden="true" />
        )}
        <span
          className={`absolute start-3 top-3 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${badge.cls}`}
        >
          {badge.label}
        </span>
      </div>
      <div className="space-y-1.5 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-wing-blue">
          {t("breederAuction")}
        </p>
        <h3 className="font-display text-lg font-bold leading-snug" data-testid="sale-card-title">
          {sale.breederName}
        </h3>
        <p className="text-sm text-ink/60">
          {title}
          {sale.breederPlace ? ` · ${sale.breederPlace}` : ""}
        </p>
        {/* Cât nu s-a dat startul, pe card nu scrie câți porumbei sunt — clientul:
            „fără porumbeii care vor fi în licitație”. Tot așa face voiajor.net:
            numărul apare doar la licitațiile care se licitează deja. */}
        {!viitoare && (
          <p className="text-sm text-ink/70" data-testid="sale-card-counts">
            {t("lotsCount", { count: sale.lotCount })} · {t("pigeonsCount", { count: sale.pigeonCount })}
          </p>
        )}
        <p className="text-sm font-semibold" data-testid="sale-card-when">
          {viitoare ? when.formatRange(sale.nextAt, sale.lastAt) : when.format(sale.nextAt)}
        </p>
        {sale.status !== "CLOSED" && (
          <div className="flex items-center justify-between pt-1 text-sm">
            <span className="text-xs uppercase tracking-wide text-ink/50">{eticheta}</span>
            <Countdown
              target={sale.nextAt.toISOString()}
              compact
              zeroLabel={sale.status === "SCHEDULED" ? ta("startingNow") : ta("closingNow")}
              refreshOnZero
            />
          </div>
        )}
      </div>
    </Link>
  );
}
