import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import { normalizeSearch, DIACRITICE_DIN, DIACRITICE_IN } from "@/lib/search";
import SaleCard from "@/components/SaleCard";
import AuctionCard from "@/components/AuctionCard";
import { cardInclude, toCardData, LOTURI_PORNITE, type AuctionWithCard } from "@/lib/queries";
import { getSaleCards } from "@/lib/sale-cards";
import PageHeader from "@/components/PageHeader";
import { Semn, Porumbel } from "@/components/Semne";

export const dynamic = "force-dynamic";

/**
 * Licitațiile crescătorilor.
 *
 * Clientul: „când intru pe licitații să apară doar intrările spre licitații
 * CRESCĂTOR (foto cu licitațiile active). ATÂT, FĂRĂ PORUMBEI! Doar după ce dau
 * click pe licitația unui crescător îmi arată lotul sau loturile cu porumbei."
 *
 * Căutarea rămâne după porumbel — e felul în care caută omul — dar răspunsul e
 * licitația în care se află, nu porumbelul scos din context.
 */
export default async function AuctionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auction");
  const ts = await getTranslations("sales");
  const tc = await getTranslations("common");
  const sp = await searchParams;

  const status = (["LIVE", "SCHEDULED", "CLOSED"].includes(sp.status ?? "")
    ? sp.status!
    : "LIVE") as "LIVE" | "SCHEDULED" | "CLOSED";
  const q = (sp.q ?? "").trim();

  let carduri = await getSaleCards(status);

  /*
    Căutarea, în doi pași.

    Întâi aflăm ce porumbei se potrivesc, cu o interogare care aduce numele,
    seria, linia și rubrica la litere mici fără diacritice — de partea bazei,
    nu doar de partea omului. Fără asta, „cuca lui nita" nu găsește
    „CUCA lui NIȚĂ": baza compară exact, iar „ț" nu e „t".

    Apoi păstrăm licitațiile care îi conțin: omul caută un porumbel, dar
    aterizează în licitația crescătorului, de unde vede tot lotul.
  */
  let potriviriPeStare: Record<string, number> = {};
  let porumbei: AuctionWithCard[] = [];
  if (q) {
    const termen = `%${normalizeSearch(q)}%`;
    const randuri = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Pigeon"
      WHERE lower(translate(
              coalesce(name, '') || ' ' || coalesce("ringNumber", '') || ' ' ||
              coalesce(strain, '') || ' ' || coalesce("taglineRo", '') || ' ' ||
              coalesce("taglineEn", '') || ' ' || coalesce("bredBy", '') || ' ' ||
              coalesce("offeredBy", ''),
              ${DIACRITICE_DIN}, ${DIACRITICE_IN})) LIKE ${termen}
      LIMIT 500`;
    const pigeonIds = randuri.map((r) => r.id);

    const sloganuri = await prisma.sale.findMany({
      where: {
        archivedAt: null,
        lots: { some: { auctions: { some: { pigeonId: { in: pigeonIds }, hiddenAt: null } } } },
      },
      select: { slug: true, lots: { select: { status: true } } },
    });
    // câte potriviri sunt în celelalte file — altfel omul vede „niciun rezultat"
    // deși porumbelul lui e la „Închise" sau la „În curând"
    const peStare = await prisma.auction.groupBy({
      by: ["status"],
      where: { pigeonId: { in: pigeonIds }, saleMode: "AUCTION", hiddenAt: null, ...LOTURI_PORNITE },
      _count: { _all: true },
    });
    potriviriPeStare = Object.fromEntries(peStare.map((r) => [r.status, r._count._all]));

    const gasite = new Set(sloganuri.map((s) => s.slug));
    carduri = carduri.filter((c) => gasite.has(c.slug));

    // Cine caută un porumbel anume vrea să-l vadă, nu doar licitația lui. Fără
    // căutare, lista rămâne curată: numai licitațiile crescătorilor.
    porumbei = await prisma.auction.findMany({
      where: { status, saleMode: "AUCTION", hiddenAt: null, pigeonId: { in: pigeonIds }, ...LOTURI_PORNITE },
      include: cardInclude,
      orderBy: status === "CLOSED" ? { closedAt: "desc" } : { endsAt: "asc" },
      take: 30,
    });
  }

  /* Clientul: „transformă filtrele existente în trei butoane vizibile… adaugă
     iconițe specifice fiecărei categorii". Aceleași trei file, doar mai mari
     și cu un semn în față. */
  const tabs = [
    { key: "LIVE", label: t("statusLive"), icon: "unde" },
    { key: "SCHEDULED", label: t("statusScheduled"), icon: "ceas" },
    { key: "CLOSED", label: t("statusClosed"), icon: "bifa" },
  ] as const;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title={ts("sectionTitle")} intro={ts("sectionIntro")} icon="ciocanel">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <a
              key={tab.key}
              href={`?status=${tab.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              data-testid={`tab-${tab.key.toLowerCase()}`}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors ${
                status === tab.key
                  ? "bg-ink text-ivory ring-2 ring-wing-orange"
                  : "border border-line-blue bg-white text-ink hover:border-wing-blue hover:bg-sky-soft"
              }`}
            >
              <Semn name={tab.icon} size={16} />
              {tab.label}
            </a>
          ))}
          <form className="relative ms-auto" method="get">
            <input type="hidden" name="status" value={status} />
            <input
              name="q"
              defaultValue={q}
              placeholder={tc("search")}
              data-testid="search-input"
              className="w-full min-w-56 rounded-full border border-line-blue bg-white py-2.5 ps-4 pe-10 text-sm outline-none transition-colors focus:border-wing-blue sm:w-64"
            />
            <span className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-wing-blue/70">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </span>
          </form>
        </div>
      </PageHeader>

      {carduri.length === 0 && porumbei.length === 0 ? (
        <div
          className="rounded-3xl border border-line-blue bg-ivory-soft py-20 text-center"
          data-testid="no-results"
        >
          {/* clientul: „înlocuiți liniuța existentă cu o ilustrație elegantă" */}
          <Porumbel className="mx-auto mb-4 text-wing-blue/35" />
          {/* Clientul: „înlocuiți liniuța existentă" — era `common.none`, adică „—". */}
          <p className="text-lg font-semibold text-ink">
            {q ? t("noSearchResults", { q }) : t("emptyCategory")}
          </p>
          <p className="mt-1 text-ink-soft">{tc("comeBack")}</p>
          {/* Porumbelul căutat poate fi într-o altă filă. În loc să-l lăsăm pe om
              să încerce filele pe rând, îi spunem unde e și îl ducem acolo. */}
          {q &&
            tabs
              .filter((tab) => tab.key !== status && (potriviriPeStare[tab.key] ?? 0) > 0)
              .map((tab) => (
                <p key={tab.key} className="mt-3">
                  <a
                    href={`?status=${tab.key}&q=${encodeURIComponent(q)}`}
                    data-testid="search-other-tab"
                    className="font-semibold text-wing-blue hover:underline"
                  >
                    {t("foundInTab", { count: potriviriPeStare[tab.key] ?? 0, tab: tab.label })} →
                  </a>
                </p>
              ))}
        </div>
      ) : (
        <>
          {/* Clientul le vrea mai late, cu un rând întreg pe ecran: două pe rând
              pe calculator, nu trei. */}
          {carduri.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2" data-testid="sales-section">
              {carduri.map((c) => (
                <SaleCard key={c.slug} sale={c} mare />
              ))}
            </div>
          )}
          {porumbei.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display mb-4 text-xl font-bold">{t("searchPigeons")}</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {porumbei.map((a) => (
                  <AuctionCard key={a.id} auction={toCardData(a)} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
