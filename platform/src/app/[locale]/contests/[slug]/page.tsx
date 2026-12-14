import { notFound } from "next/navigation";
import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { cardInclude, toCardData } from "@/lib/queries";
import AuctionCard from "@/components/AuctionCard";
import RichText from "@/components/RichText";
import { platformFormat } from "@/lib/platform-time";
import { intlLocale, pick } from "@/lib/locales";

export const dynamic = "force-dynamic";

export default async function ContestPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contests");
  const currentLocale = await getLocale();

  const contest = await prisma.contest.findFirst({
    where: { slug, published: true },
    include: { auctions: { include: cardInclude, orderBy: { endsAt: "asc" } } },
  });
  if (!contest) notFound();

  const title = pick(currentLocale, contest.titleRo, contest.titleEn);
  const desc = pick(currentLocale, contest.descRo, contest.descEn);
  const rules = pick(currentLocale, contest.rulesRo, contest.rulesEn);

  const fmt = (d: Date) =>
    platformFormat(intlLocale(currentLocale), {
      dateStyle: "long",
    }).format(d);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/contests" className="-ms-2 inline-block rounded-lg px-2 py-2 text-sm text-ink-soft hover:text-wing-orange">
        {t("backToList")}
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-wing-blue px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
          {t(`status${contest.status}` as "statusUPCOMING")}
        </span>
        <span className="text-sm text-ink-soft">
          {t("period")}: {fmt(contest.startsAt)} – {fmt(contest.endsAt)}
        </span>
      </div>

      <h1 className="font-display mt-3 text-3xl font-bold" data-testid="contest-title">
        {title}
      </h1>

      {contest.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={contest.coverUrl}
          alt={title}
          data-testid="contest-cover"
          className="mt-5 aspect-[16/6] w-full rounded-2xl border border-line-blue object-cover"
        />
      )}
      {desc && <p className="mt-3 leading-relaxed text-ink/80">{desc}</p>}

      {rules && (
        <section className="mt-8 rounded-2xl border border-line-blue bg-white p-6" data-testid="contest-rules">
          <h2 className="font-display mb-3 text-xl font-bold">{t("rules")}</h2>
          <RichText text={rules} />
        </section>
      )}

      <section className="mt-10" data-testid="contest-lots">
        <h2 className="font-display mb-5 text-2xl font-bold">{t("lots")}</h2>
        {contest.auctions.length === 0 ? (
          <p className="text-ink-soft">{t("noLots")}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {contest.auctions.map((a) => (
              <AuctionCard key={a.id} auction={toCardData(a)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
