import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { platformFormat } from "@/lib/platform-time";
import { intlLocale, pick } from "@/lib/locales";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  UPCOMING: "bg-wing-blue text-white",
  ACTIVE: "bg-wing-red text-white",
  FINISHED: "bg-ink/70 text-ivory",
};

export default async function ContestsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contests");
  const currentLocale = await getLocale();

  const contests = await prisma.contest.findMany({
    where: { published: true },
    include: { _count: { select: { auctions: true } } },
    orderBy: [{ status: "asc" }, { startsAt: "desc" }],
  });

  const fmt = (d: Date) =>
    platformFormat(intlLocale(currentLocale), {
      dateStyle: "medium",
    }).format(d);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <PageHeader title={t("title")} intro={t("subtitle")} icon="cupa" />

      {contests.length === 0 ? (
        <p className="mt-10 text-ink-soft" data-testid="contests-empty">
          {t("empty")}
        </p>
      ) : (
        <div className="mt-8 space-y-5">
          {contests.map((c) => {
            const title = pick(currentLocale, c.titleRo, c.titleEn);
            const desc = pick(currentLocale, c.descRo, c.descEn);
            return (
              <Link
                key={c.id}
                href={`/contests/${c.slug}`}
                data-testid="contest-card"
                className="card-hover block overflow-hidden rounded-2xl border border-line-blue bg-white"
              >
                {c.coverUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.coverUrl}
                    alt={title}
                    data-testid="contest-card-cover"
                    className="aspect-[16/5] w-full object-cover"
                  />
                )}
                <div className="p-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                      STATUS_STYLE[c.status] ?? "bg-ink/10"
                    }`}
                  >
                    {t(`status${c.status}` as "statusUPCOMING")}
                  </span>
                  <span className="text-sm text-ink-soft">
                    {t("period")}: {fmt(c.startsAt)} – {fmt(c.endsAt)}
                  </span>
                </div>
                <h2 className="font-display mt-3 text-2xl font-bold">{title}</h2>
                {desc && <p className="mt-2 line-clamp-2 text-ink-soft">{desc}</p>}
                {c._count.auctions > 0 && (
                  <p className="mt-3 text-sm font-semibold text-wing-blue">
                    {c._count.auctions} × {t("lots").toLowerCase()}
                  </p>
                )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
