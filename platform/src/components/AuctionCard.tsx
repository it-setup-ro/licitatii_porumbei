import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money";
import Countdown from "./Countdown";
import { getEurRate } from "@/lib/fx";
import { equivalentLabel } from "@/lib/fx-math";
import { SEX_SYMBOL } from "@/lib/pigeon";
import { intlLocale, pick } from "@/lib/locales";
import { platformFormat } from "@/lib/platform-time";

export type AuctionCardData = {
  id: string;
  status: string;
  currency: string;
  startPriceCents: number;
  currentPriceCents: number;
  startsAt: Date;
  endsAt: Date;
  bidCount: number;
  /** „1.04" — porumbeii din licitațiile pe loturi */
  lotLabel?: string | null;
  pigeon: {
    name: string;
    taglineRo: string | null;
    taglineEn: string | null;
    ringNumber: string;
    sex: string;
    birthYear: number;
    strain: string | null;
    imageUrl: string | null;
  };
};

/**
 * `mare` = cardul dintr-un rand care umple ecranul (lista de licitatii si
 * loturile dintr-o licitatie). Clientul: „sa nu se vada si alea de jos. Si
 * eventual mai late, sa se vada bine." In rest, cardul ramane compact.
 */
export default async function AuctionCard({
  auction,
  mare = false,
}: {
  auction: AuctionCardData;
  mare?: boolean;
}) {
  const t = await getTranslations("auction");
  const locale = await getLocale();
  const eurRate = await getEurRate();
  const title = auction.pigeon.name;
  const sexSymbol = SEX_SYMBOL[auction.pigeon.sex] ?? "";
  const tagline = pick(locale, auction.pigeon.taglineRo, auction.pigeon.taglineEn);
  const price =
    auction.bidCount > 0 || auction.status === "CLOSED"
      ? auction.currentPriceCents
      : auction.startPriceCents;
  const live = auction.status === "LIVE";

  const badge =
    auction.status === "LIVE"
      ? { label: t("statusLive"), cls: "bg-wing-red text-white" }
      : auction.status === "SCHEDULED"
        ? { label: t("statusScheduled"), cls: "bg-wing-blue text-white" }
        : { label: t("statusClosed"), cls: "bg-ink/75 text-ivory" };

  return (
    <Link
      href={`/auctions/${auction.id}`}
      className={`card-hover overflow-hidden rounded-2xl border border-line-blue bg-white ${
        // pe tableta cardul umple ecranul, cum a cerut clientul; pe calculator
        // un card de 550 px lat si 780 inalt devenea un turn cu poza plutind
        // intr-o rama goala, de unde „pe calculator pare intins"
        mare ? "flex flex-col sm:min-h-[72vh] lg:min-h-0" : "block"
      }`}
      data-testid="auction-card"
    >
      {/* Poza întreagă, fără colțuri tăiate: clientul pune pe poze palmaresul,
          adresa și steagul chiar la margini, care dispăreau la decupare. */}
      <div className={`relative bg-white ${mare ? "aspect-[4/3] sm:aspect-auto sm:flex-1 lg:aspect-[4/3] lg:flex-none" : "aspect-[4/3]"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={auction.pigeon.imageUrl ?? "/pigeons/p1.svg"}
          alt={title}
          className="h-full w-full object-contain"
          data-testid="card-image"
        />
        <span
          className={`absolute start-3 top-3 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${badge.cls}`}
        >
          {badge.label}
        </span>
      </div>
      <div className="space-y-2 p-4">
        {auction.lotLabel && (
          <p
            className="text-xs font-bold uppercase tracking-wide text-wing-blue"
            data-testid="card-lot-label"
          >
            {t("lotLabel", { label: auction.lotLabel })}
          </p>
        )}
        <h3 className="font-display text-lg font-bold leading-snug">{title}</h3>
        {tagline && (
          <p className="line-clamp-2 text-sm font-medium text-wing-orange">{tagline}</p>
        )}
        <p className="text-xs font-semibold text-ink">
          {sexSymbol && (
            <span className="me-1 font-bold" data-testid="card-sex">
              {sexSymbol}
            </span>
          )}
          {auction.pigeon.ringNumber}
          {auction.pigeon.strain ? ` · ${auction.pigeon.strain}` : ""}
        </p>
        <div className="flex items-end justify-between pt-1">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-ink">
              {auction.status === "CLOSED"
                ? auction.bidCount > 0
                  ? t("soldFor")
                  : t("notSold")
                : auction.bidCount > 0
                  ? t("currentBid")
                  : t("startPrice")}
            </p>
            {(auction.status !== "CLOSED" || auction.bidCount > 0) && (
              <>
                <p className="text-xl font-bold text-wing-orange">
                  {formatMoney(price, auction.currency, locale)}
                </p>
                {eurRate && (
                  <p className="mt-1">
                    <span
                      className="inline-block rounded-full bg-wing-blue px-2.5 py-0.5 text-xs font-bold text-white"
                      data-testid="price-equiv"
                    >
                      {equivalentLabel(price, auction.currency, locale, eurRate)}
                    </span>
                  </p>
                )}
              </>
            )}
          </div>
          {/* „Se închide în" cu roșu — clientul: să sară în ochi cât timp mai e */}
          <div className={`text-end ${live ? "text-wing-red" : "text-ink"}`} data-testid="card-time">
            <p className="text-xs font-bold uppercase tracking-wide">
              {auction.status === "SCHEDULED"
                ? t("startsIn")
                : auction.status === "CLOSED"
                  ? t("endedAt")
                  : t("endsIn")}
            </p>
            {auction.status !== "CLOSED" ? (
              <span className="font-bold">
                <Countdown
                  target={(auction.status === "SCHEDULED"
                    ? auction.startsAt
                    : auction.endsAt
                  ).toISOString()}
                  compact
                  zeroLabel={auction.status === "SCHEDULED" ? t("startingNow") : t("closingNow")}
                  refreshOnZero
                />
              </span>
            ) : (
              <span className="text-sm font-semibold">
                {platformFormat(intlLocale(locale), {
                  dateStyle: "medium",
                }).format(auction.endsAt)}
              </span>
            )}
          </div>
        </div>
        <p className="text-xs font-semibold text-ink">{t("bidsCount", { count: auction.bidCount })}</p>
      </div>
    </Link>
  );
}
