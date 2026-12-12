import UnavailableButton from "@/components/admin/UnavailableButton";
import { getEurRate } from "@/lib/fx";
import { notFound } from "next/navigation";
import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth";
import { formatMoney } from "@/lib/money";
import { incrementFor, minimumAcceptableMax } from "@/lib/bidding";
import { bidderCountForAuction, reserveState } from "@/lib/auction-service";
import StickyBidBar from "@/components/StickyBidBar";
import { Link } from "@/i18n/navigation";
import LiveAuctionPanel from "@/components/LiveAuctionPanel";
import BuyNowPanel from "@/components/BuyNowPanel";
import LotGallery from "@/components/LotGallery";
import BidHistory, { type BidRow } from "@/components/BidHistory";
import PedigreeTree from "@/components/PedigreeTree";
import { describeTraits, parseTraits } from "@/lib/pigeon-traits";
import { messagesFor } from "@/lib/messages";
import StarRating from "@/components/StarRating";
import WatchButton from "@/components/WatchButton";
import { lotLabel } from "@/lib/lots";
import { intlLocale, pick } from "@/lib/locales";
import { platformFormat } from "@/lib/platform-time";
import { maskName } from "@/lib/mask-name";
import { Semn, type NumeSemn } from "@/components/Semne";
import { LAT, PigeonBanner, PigeonBreadcrumb } from "@/components/PigeonHero";

/**
 * Pagina unui lot, după macheta clientului („SPECIFICAȚII DE ACTUALIZARE —
 * PAGINA INDIVIDUALĂ A PORUMBELULUI”):
 *
 *   bandă bleumarin de navigare (acasă › licitații › licitația › lotul)
 *   banderolă de identificare (lot, nume, origine, serie, starea licitației)
 *   trei coloane: poza + pedigree | despre porumbel + palmares | licitația
 *   bandă cu ce oferă platforma
 *
 * Pe telefon totul se așază în ordinea cerută de client: poza, despre
 * porumbel, prețul, ofertele, vânzătorul, palmaresul, descrierea. De aceea
 * coloanele sunt `contents` sub `lg` — altfel panoul de licitat ar ajunge
 * după descriere, la două ecrane de derulare distanță de poză.
 */

export const dynamic = "force-dynamic";

export default async function AuctionDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auction");
  const tp = await getTranslations("pigeon");
  const tn = await getTranslations("nav");
  const currentLocale = await getLocale();

  const auction = await prisma.auction.findUnique({
    where: { id },
    include: {
      pigeon: {
        include: {
          media: { orderBy: { sortIdx: "asc" } },
          results: { orderBy: [{ year: "desc" }, { place: "asc" }] },
          seller: true,
        },
      },
      bids: { orderBy: { seq: "desc" }, take: 100, include: { bidder: true } },
      lot: { include: { sale: { include: { breeder: true } } } },
      _count: { select: { bids: true } },
    },
  });
  if (!auction || ["DRAFT", "PENDING_APPROVAL", "REJECTED"].includes(auction.status)) notFound();
  // scos de pe site de administrator: pentru vizitatori nu există
  if (auction.hiddenAt) notFound();

  const [settings, user, eurRate] = await Promise.all([
    getSettings(),
    getCurrentUser(),
    getEurRate(),
  ]);
  const pigeon = auction.pigeon;
  const seller = pigeon.seller;
  // Porumbeii din licitațiile pe loturi îi introduce administratorul; vânzătorul
  // pe care îl vede cumpărătorul e crescătorul licitației, nu contul adminului.
  const lotSale = auction.lot?.sale ?? null;
  const breeder = lotSale?.breeder ?? null;
  const lotLabelText =
    auction.lot && auction.lotPosition ? lotLabel(auction.lot.number, auction.lotPosition) : null;

  /*
    Până la startul lotului, porumbelul nu există pentru vizitatori.

    Clientul: „aș vrea să apară «în curând» să se vadă doar perioada când se va
    da startul și crescătorul, fără porumbeii care vor fi în licitație”. Scoaterea
    din liste nu ajunge: un link trimis pe WhatsApp ar arăta tot. Administratorul
    și crescătorul licitației îl văd în continuare, ca să poată pregăti licitația.
  */
  const lotNepornit = auction.lot !== null && !["LIVE", "CLOSED"].includes(auction.lot.status);
  const alLui = user?.role === "ADMIN" || (breeder?.userId != null && breeder.userId === user?.id);
  if (lotNepornit && !alLui) notFound();

  const sellerStats = await prisma.review.aggregate({
    where: { sellerId: seller.id, status: "VISIBLE" },
    _avg: { rating: true },
    _count: true,
  });

  const watching = user
    ? (await prisma.watchItem.findUnique({
        where: { userId_auctionId: { userId: user.id, auctionId: id } },
      })) !== null
    : false;

  const leadingBid = auction.bids.find((b) => b.isLeading);
  const bidderCount = await bidderCountForAuction(auction.id);
  const stepCents = incrementFor(auction.currentPriceCents, settings.increments);
  const reserve = reserveState(auction.reservePriceCents, auction.currentPriceCents);

  // Numele sub care apare contul care vinde. Cand „Oferit de" spune acelasi
  // lucru, nu-l mai repetam in fisa — ar arata ca doua informatii diferite.
  const sellerLabel = breeder?.name ?? seller.sellerCompany ?? seller.name;
  const tagline = pick(currentLocale, pigeon.taglineRo, pigeon.taglineEn);
  const desc = pick(currentLocale, pigeon.descRo, pigeon.descEn);

  const minNext = minimumAcceptableMax(
    auction.currentPriceCents,
    auction._count.bids > 0,
    auction.startPriceCents,
    settings.increments
  );

  /*
    Cine conduce deja are alt minim: ca sa-si ridice plafonul trebuie sa treaca
    peste PROPRIUL plafon secret, nu peste pretul vizibil. Fara asta, liderului i
    se arata suma pe care ar trebui s-o dea un contracandidat — o trimite si
    primeste „oferta prea mica", fara sa inteleaga de ce.
    E propriul lui plafon, deci nu divulgam nimic.
  */
  const viewerIsLeading = Boolean(user && leadingBid && leadingBid.bidderId === user.id);
  const minNextForViewer =
    viewerIsLeading && leadingBid
      ? leadingBid.maxAmountCents + incrementFor(auction.currentPriceCents, settings.increments)
      : minNext;

  const dateFmt = platformFormat(intlLocale(currentLocale), {
    dateStyle: "short",
    timeStyle: "short",
  });
  // În banda de sus data se scrie pe larg, ca în machetă: „23 oct. 2026, 21:00".
  const bandaFmt = platformFormat(intlLocale(currentLocale), {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const whenLabel =
    auction.status === "CLOSED"
      ? t("endedOn", { when: bandaFmt.format(auction.endsAt) })
      : auction.status === "SCHEDULED"
        ? t("startsOn", { when: bandaFmt.format(auction.startsAt) })
        : auction.status === "LIVE"
          ? t("endsOn", { when: bandaFmt.format(auction.endsAt) })
          : null;
  const statusLabel =
    auction.status === "CLOSED"
      ? t("closedAuction")
      : auction.status === "LIVE"
        ? t("liveAuction")
        : t("statusScheduled");

  const bidRows: BidRow[] = auction.bids.map((b) => ({
    id: b.id,
    // Numele public ales de om. Numele real nu apare niciodata aici.
    name: b.bidder.nickname ?? maskName(b.bidder.name),
    amount: formatMoney(b.amountCents, auction.currency, currentLocale),
    when: dateFmt.format(b.createdAt),
    leading: b.isLeading,
    auto: b.auto,
  }));

  // fisa detaliata, in stil pipa: doar randurile completate
  const traitGroups = describeTraits(parseTraits(pigeon.traitsJson), messagesFor(currentLocale).traits);

  const hasExtras =
    pigeon.color ||
    pigeon.strain ||
    pigeon.pedigreeJson ||
    traitGroups.length > 0 ||
    auction.dnaSexGuaranteed;

  /* Coloanele: `contents` pe telefon (ordinea cerută de client, cu `order`),
     coloane adevărate de la `lg` în sus. */
  const coloana = "contents lg:block lg:space-y-6";

  return (
    <div>
      <PigeonBreadcrumb
        homeLabel={tn("home")}
        auctionsLabel={tn("auctions")}
        saleHref={lotSale ? `/sales/${lotSale.slug}` : null}
        saleTitle={lotSale ? pick(currentLocale, lotSale.titleRo, lotSale.titleEn) : null}
        lotLabelText={lotLabelText ? t("lotLabel", { label: lotLabelText }) : null}
        pigeonName={pigeon.name}
        whenLabel={whenLabel}
      />
      <PigeonBanner
        lotLabelText={lotLabelText ? t("lotLabel", { label: lotLabelText }) : null}
        name={pigeon.name}
        origin={tagline}
        ring={pigeon.ringNumber}
        sexLabel={tp(`sex${pigeon.sex}` as "sexM")}
        status={auction.status}
        statusLabel={statusLabel}
      />

      <div className={`${LAT} py-6`}>
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_minmax(0,0.92fr)]">
          {/* ── Coloana 1: poza și pedigree-ul ── */}
          <div className={`${coloana} lg:col-start-1 lg:row-start-1 xl:col-start-1 xl:row-start-1`}>
            <div className="order-1 lg:order-none">
              <LotGallery
                media={pigeon.media}
                alt={pigeon.name}
                pedigreeUrl={pigeon.pedigreeUrl}
                labels={{
                  photos: t("photos"),
                  video: t("video"),
                  pedigree: tp("pedigree"),
                  openPedigree: tp("openPedigree"),
                }}
              />
            </div>
          </div>

          {/* ── Coloana 2: despre porumbel, palmares, descriere ── */}
          <div
            className={`${coloana} lg:col-span-2 lg:col-start-1 lg:row-start-2 xl:col-span-1 xl:col-start-2 xl:row-start-1`}
          >
            {/* Fișa scurtă: rânduri etichetă — valoare, ca în machetă */}
            <Card titlu={tp("about")} semn="info" testid="lot-facts" className="order-2 lg:order-none">
              <dl className="overflow-hidden rounded-xl border border-line-blue">
                <Rand label={tp("ring")} value={pigeon.ringNumber} testid="fact-ring" />
                <Rand
                  label={tp("sex")}
                  value={tp(`sex${pigeon.sex}` as "sexM")}
                  testid="fact-sex"
                />
                {tagline && <Rand label={tp("origin")} value={tagline} testid="fact-origin" />}
                {breeder && (
                  <Rand label={t("breederLabel")} value={breeder.name} testid="fact-breeder" />
                )}
                {pigeon.bredBy && (
                  <Rand label={tp("bredBy")} value={pigeon.bredBy} testid="fact-bred-by" />
                )}
                {/* Clientul: „lângă «Reprodus de» să mai scrie vândut de și cine îl
                    vinde". La licitațiile pe loturi e crescătorul; la restul,
                    firma sau numele vânzătorului. */}
                <Rand label={tp("soldBy")} value={sellerLabel} testid="fact-sold-by" />
                {pigeon.offeredBy && pigeon.offeredBy !== sellerLabel && (
                  <Rand label={tp("offeredBy")} value={pigeon.offeredBy} testid="fact-offered-by" />
                )}
              </dl>
            </Card>

            {/* Palmaresul — una dintre zonele cerute apăsat de client */}
            {pigeon.results.length > 0 && (
              <Card
                titlu={tp("sportResults")}
                semn="cupa"
                testid="lot-results"
                className="order-6 lg:order-none"
              >
                <ul className="overflow-hidden rounded-xl border border-line-blue" data-testid="results-table">
                  {pigeon.results.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line-blue/60 px-4 py-2.5 text-sm last:border-0 odd:bg-sky-soft/50"
                    >
                      <span className="text-[#36B947]" aria-hidden="true">
                        <Semn name="bifa" size={16} />
                      </span>
                      <span className="rounded bg-gold-soft px-2 py-0.5 font-bold text-ink">
                        {tp("resultPlace", { place: r.place })}
                      </span>
                      <span className="font-semibold text-ink">
                        {r.raceName} {r.year ?? ""}
                      </span>
                      <span className="ms-auto text-ink-soft">
                        {r.distanceKm ? `${r.distanceKm} km` : ""}
                        {r.participants ? ` · ${tp("resultOf", { count: r.participants })}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Descrierea lunga */}
            {desc && (
              <Card
                titlu={t("story")}
                semn="articole"
                testid="lot-description"
                className="order-7 lg:order-none"
              >
                <p className="whitespace-pre-line leading-relaxed text-ink-soft">{desc}</p>
              </Card>
            )}

            {/* Restul informatiilor, la un buton */}
            {hasExtras && (
              <details
                className="order-8 overflow-hidden rounded-2xl border border-line-blue bg-white shadow-sm lg:order-none"
                data-testid="lot-more"
              >
                <summary className="cursor-pointer px-5 py-4 font-display text-lg font-bold text-ink">
                  {t("moreDetails")}
                </summary>
                <div className="space-y-6 border-t border-line-blue p-5">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {pigeon.color && <Fact label={tp("color")} value={pigeon.color} />}
                    {pigeon.strain && <Fact label={tp("strain")} value={pigeon.strain} />}
                    <Fact
                      label={tp("category")}
                      value={tp(`category${pigeon.category}` as "categoryRACING")}
                    />
                  </div>

                  {/* Fisa detaliata a porumbelului */}
                  {traitGroups.length > 0 && (
                    <div data-testid="lot-traits">
                      <h3 className="font-display mb-3 text-lg font-bold text-ink">{tp("traits")}</h3>
                      <div className="space-y-4">
                        {traitGroups.map((g) => (
                          <div key={g.key}>
                            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-ink-soft">
                              {g.label}
                            </p>
                            <dl className="overflow-hidden rounded-xl border border-line-blue">
                              {g.rows.map((r) => (
                                <div
                                  key={r.key}
                                  className="flex justify-between gap-4 border-b border-line-blue/60 px-4 py-2 text-sm last:border-0 odd:bg-sky-soft/50"
                                  data-testid={`trait-row-${r.key}`}
                                >
                                  <dt className="text-ink-soft">{r.label}</dt>
                                  <dd className="text-end font-semibold text-ink">{r.value}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {pigeon.pedigreeJson && <PedigreeTree pedigreeJson={pigeon.pedigreeJson} />}

                  <div className="text-sm">
                    <p className="font-semibold text-ink">{t("shipping")}</p>
                    <p className="mt-1 text-ink-soft">
                      {t(`shipping${auction.shippingMode}` as "shippingSELLER")} ·{" "}
                      {t(`shippingPayer${auction.shippingPayer}` as "shippingPayerBUYER")}
                    </p>
                    <p className="mt-4 font-semibold text-ink">{t("guarantees")}</p>
                    <p className="mt-1 text-ink-soft">
                      {t("guaranteeText", {
                        months: settings.aftersalesInfertileMonths,
                        sick: settings.aftersalesSickHours,
                        dead: settings.aftersalesDeadHours,
                      })}
                    </p>
                    {auction.dnaSexGuaranteed && (
                      <p className="mt-3 inline-block rounded-full bg-wing-blue/10 px-3 py-1 text-xs font-bold text-wing-blue">
                        🧬 {t("dnaGuaranteed")}
                      </p>
                    )}
                  </div>
                </div>
              </details>
            )}

            {/* Clientul: „când dau click pe un porumbel să apară DOAR informațiile
                legate de el. Fără «Porumbei asemănători» — se creează confuzie."
                Lista lotului rămâne la un clic distanță, pe pagina licitației. */}
          </div>

          {/* ── Coloana 3: prețul, ofertele, vânzătorul ── */}
          <div
            className={`${coloana} lg:col-start-2 lg:row-start-1 xl:col-start-3 xl:row-start-1`}
          >
            <div className="order-3 space-y-4 lg:order-none">
              {auction.saleMode === "FIXED" ? (
                <BuyNowPanel
                  auctionId={auction.id}
                  priceCents={auction.startPriceCents}
                  currency={auction.currency}
                  sold={auction.status !== "LIVE"}
                  userId={user?.id ?? null}
                  userIsSeller={user?.id === auction.sellerId}
                  eurRate={eurRate}
                />
              ) : (
                <LiveAuctionPanel
                  auctionId={auction.id}
                  status={auction.status}
                  currency={auction.currency}
                  initialPriceCents={auction.currentPriceCents}
                  startPriceCents={auction.startPriceCents}
                  initialBidCount={auction._count.bids}
                  initialBidderCount={bidderCount}
                  initialEndsAt={auction.endsAt.toISOString()}
                  minNextCents={minNextForViewer}
                  yourMaxCents={viewerIsLeading && leadingBid ? leadingBid.maxAmountCents : null}
                  stepCents={stepCents}
                  reserve={reserve}
                  userId={user?.id ?? null}
                  userIsSeller={user?.id === auction.sellerId}
                  userIsLeading={leadingBid?.bidderId === user?.id}
                  winAnimationEnabled={settings.winAnimationEnabled}
                  winSoundEnabled={settings.winSoundEnabled}
                  eurRate={eurRate}
                  snipeMinutes={auction.lot?.snipeWindowMinutes ?? settings.snipeWindowMinutes}
                  extensionMinutes={auction.lot?.extensionMinutes ?? settings.extensionMinutes}
                  accountBlocked={
                    user &&
                    settings.accountApprovalRequired &&
                    user.role !== "ADMIN" &&
                    user.accountStatus !== "APPROVED"
                      ? user.accountStatus === "REJECTED"
                        ? "REJECTED"
                        : "PENDING"
                      : null
                  }
                />
              )}

              {/* Câștigătorul, în chenar auriu cu trofeu — cerut de client */}
              {auction.status === "CLOSED" && auction.winnerId && (
                <div
                  className="flex items-center gap-2 rounded-2xl border-2 border-wing-orange bg-gold-soft px-4 py-3 text-sm font-bold text-ink"
                  data-testid="winner-note"
                >
                  <span className="text-wing-orange" aria-hidden="true">
                    <Semn name="cupa" size={20} />
                  </span>
                  {t("winner")}:{" "}
                  {await (async () => {
                    const w = await prisma.user.findUnique({ where: { id: auction.winnerId! } });
                    return w?.nickname ?? maskName(w?.name ?? "—");
                  })()}
                </div>
              )}

              {auction.unavailableAt && (
                <div
                  className="rounded-2xl border border-wing-red/30 bg-wing-red/5 p-4 text-sm font-semibold text-wing-red"
                  data-testid="pigeon-unavailable"
                >
                  {t("unavailableNotice")}
                </div>
              )}

              {user?.role === "ADMIN" &&
                auction.status === "CLOSED" &&
                auction.winnerId &&
                !auction.unavailableAt && <UnavailableButton auctionId={auction.id} />}

              {user && auction.status === "LIVE" && (
                <WatchButton auctionId={auction.id} initialWatching={watching} />
              )}
            </div>

            {/* Ofertele stau sub preț: acolo se uită omul când cântărește dacă
                să liciteze (cerut de client). */}
            {auction.saleMode !== "FIXED" && (
              <Card
                titlu={t("bidHistory")}
                semn="ciocanel"
                testid="bid-history-box"
                className="order-4 lg:order-none"
              >
                <BidHistory
                  bids={bidRows}
                  live={auction.status === "LIVE"}
                  auctionId={auction.id}
                  currency={auction.currency}
                />
              </Card>
            )}

            {/* Crescatorul: al licitatiei pe loturi, sau contul care vinde (fluxul vechi) */}
            {breeder && lotSale ? (
              <Card
                titlu={t("seller")}
                semn="oameni"
                testid="breeder-box"
                className="order-5 lg:order-none"
              >
                <p className="font-display text-xl font-bold uppercase text-ink">{breeder.name}</p>
                {(breeder.city || breeder.country) && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                    <Semn name="unde" size={16} />
                    {[breeder.city, breeder.country].filter(Boolean).join(", ")}
                  </p>
                )}
                <Link
                  href={`/sales/${lotSale.slug}`}
                  className="mt-3 inline-block text-sm font-semibold text-wing-blue hover:underline"
                  data-testid="breeder-sale-link"
                >
                  {t("allBreederPigeons")} →
                </Link>
              </Card>
            ) : (
              <Card
                titlu={t("seller")}
                semn="oameni"
                testid="seller-card"
                className="order-5 lg:order-none"
              >
                <p className="font-display text-xl font-bold uppercase text-ink">{sellerLabel}</p>
                {sellerStats._count > 0 && (
                  <div className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
                    <StarRating rating={sellerStats._avg.rating ?? 0} />
                    <span>
                      {(sellerStats._avg.rating ?? 0).toFixed(1)} · {sellerStats._count}
                    </span>
                  </div>
                )}
                <Link
                  href={`/sellers/${seller.id}`}
                  className="mt-3 inline-block text-sm font-semibold text-wing-blue hover:underline"
                  data-testid="seller-link"
                >
                  {t("viewSellerProfile")} →
                </Link>
              </Card>
            )}
          </div>
        </div>

        {/* ── Banda de jos: ce oferă platforma. Doar ce e adevărat despre lotul
            ăsta — clientul a cerut apăsat să nu promitem verificări pe care nu
            le facem. ── */}
        <ul
          className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line-blue bg-line-blue/60 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
          data-testid="trust-badges"
        >
          {pigeon.pedigreeUrl && <Trust label={t("trustPedigree")} semn="bifa" verde />}
          <Trust label={t("trustPayment")} semn="bifa" verde />
          <Trust label={t("trustShipping")} semn="camion" />
          {(breeder || seller.sellerStatus === "APPROVED") && (
            <Trust label={t("trustSeller")} semn="bifa" verde />
          )}
        </ul>
      </div>

      {/* Pe telefon, butonul de licitat ramane la indemana oricat ai derula. */}
      {auction.saleMode !== "FIXED" && auction.status === "LIVE" && (
        <StickyBidBar
          priceLabel={formatMoney(
            auction._count.bids > 0 ? auction.currentPriceCents : auction.startPriceCents,
            auction.currency,
            currentLocale
          )}
          buttonLabel={t("mobileBidNow")}
          loggedIn={Boolean(user)}
          isSeller={user?.id === auction.sellerId}
          loginHref={`/${locale}/login`}
        />
      )}
    </div>
  );
}

/** Un card luminos cu titlu bleumarin, semn și linie aurie sub titlu. */
function Card({
  titlu,
  semn,
  testid,
  className = "",
  children,
}: {
  titlu: string;
  semn: NumeSemn;
  testid?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`rounded-2xl border border-line-blue bg-white p-5 shadow-sm ${className}`}
      data-testid={testid}
    >
      <h2 className="font-display mb-1 flex items-center gap-2 text-lg font-bold text-ink">
        <span className="text-wing-orange" aria-hidden="true">
          <Semn name={semn} size={20} />
        </span>
        {titlu}
      </h2>
      <div className="mb-4 h-0.5 w-12 rounded-full bg-wing-orange" aria-hidden="true" />
      {children}
    </section>
  );
}

/** Un rând din fișa porumbelului: eticheta la stânga, valoarea la dreapta. */
function Rand({ label, value, testid }: { label: string; value: string; testid?: string }) {
  return (
    <div
      className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-line-blue/60 px-4 py-2.5 text-sm last:border-0 odd:bg-sky-soft/50"
      data-testid={testid}
    >
      <dt className="font-semibold text-ink">{label}</dt>
      <dd className="text-end text-ink-soft">{value}</dd>
    </div>
  );
}

/** Un element din banda de jos: semn, titlu scurt. */
function Trust({ label, semn, verde }: { label: string; semn: NumeSemn; verde?: boolean }) {
  return (
    <li className="flex items-center gap-3 bg-white px-4 py-4 text-sm font-semibold text-ink">
      <span className={verde ? "text-[#36B947]" : "text-wing-orange"} aria-hidden="true">
        <Semn name={semn} size={24} />
      </span>
      {label}
    </li>
  );
}

function Fact({ label, value, testid }: { label: string; value: string; testid?: string }) {
  return (
    <div data-testid={testid}>
      <p className="text-xs uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="font-semibold text-ink">{value}</p>
    </div>
  );
}
