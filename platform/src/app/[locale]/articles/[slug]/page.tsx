import { notFound } from "next/navigation";
import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import RichText from "@/components/RichText";
import { platformFormat } from "@/lib/platform-time";
import { intlLocale, pick } from "@/lib/locales";

export const dynamic = "force-dynamic";

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("articles");
  const currentLocale = await getLocale();

  const article = await prisma.article.findFirst({
    where: { slug, publishedAt: { not: null, lte: new Date() } },
    include: { media: { orderBy: { sortIdx: "asc" } } },
  });
  if (!article) notFound();

  const title = pick(currentLocale, article.titleRo, article.titleEn);
  const body = pick(currentLocale, article.bodyRo, article.bodyEn);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/articles" className="-ms-2 inline-block rounded-lg px-2 py-2 text-sm text-ink-soft hover:text-wing-orange">
        {t("backToList")}
      </Link>

      {article.media.length === 0 && article.coverUrl && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-line-blue bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={article.coverUrl} alt={title} className="aspect-[16/9] w-full object-cover" />
        </div>
      )}

      <h1 className="font-display mt-6 text-3xl font-bold" data-testid="article-title">
        {title}
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        {article.publishedAt
          ? t("published", {
              date: platformFormat(intlLocale(currentLocale), {
                dateStyle: "long",
              }).format(article.publishedAt),
            })
          : ""}
        {" · "}
        {article.authorName}
      </p>

      <div className="mt-6" data-testid="article-body">
        <RichText text={body} />
      </div>

      {article.media.length > 0 && (
        <div className="mt-8 space-y-4" data-testid="article-media">
          {article.media.map((m) =>
            m.type === "VIDEO" ? (
              <video
                key={m.id}
                src={m.url}
                controls
                playsInline
                preload="metadata"
                data-testid="article-video"
                className="w-full rounded-2xl border border-line-blue bg-ink"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={m.id}
                src={m.url}
                alt=""
                data-testid="article-image"
                className="w-full rounded-2xl border border-line-blue object-cover"
              />
            )
          )}
        </div>
      )}
    </article>
  );
}
