import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { Link } from "@/i18n/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import { pick } from "@/lib/locales";
import PageHeader from "@/components/PageHeader";
import { Semn } from "@/components/Semne";

export const dynamic = "force-dynamic";

const CATEGORIES = ["FEED", "SUPPLEMENTS", "ACCESSORIES", "RINGS", "OTHER"] as const;

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ cat?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("products");
  const tc = await getTranslations("common");
  const currentLocale = await getLocale();
  const sp = await searchParams;

  const cat = CATEGORIES.includes(sp.cat as (typeof CATEGORIES)[number]) ? sp.cat : undefined;

  const products = await prisma.product.findMany({
    where: { active: true, ...(cat ? { category: cat } : {}) },
    orderBy: [{ sortIdx: "asc" }, { nameRo: "asc" }],
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title={t("title")} intro={t("subtitle")} icon="sacosa" />

      <div className="-mt-2 mb-8 flex flex-wrap gap-2">
        <Link
          href="/products"
          data-testid="cat-all"
          className={`rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition-colors ${
            !cat
              ? "bg-ink text-ivory ring-2 ring-wing-orange"
              : "border border-line-blue bg-white hover:border-wing-blue hover:bg-sky-soft"
          }`}
        >
          {t("all")}
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={`/products?cat=${c}`}
            data-testid={`cat-${c.toLowerCase()}`}
            className={`rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition-colors ${
              cat === c
                ? "bg-ink text-ivory ring-2 ring-wing-orange"
                : "border border-line-blue bg-white hover:border-wing-blue hover:bg-sky-soft"
            }`}
          >
            {t(`category${c}` as "categoryFEED")}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div
          className="rounded-3xl border border-line-blue bg-ivory-soft py-20 text-center"
          data-testid="products-empty"
        >
          <Semn
            name="sacosa"
            size={72}
            strokeWidth={1.2}
            className="mx-auto mb-4 text-wing-blue/30"
          />
          <p className="text-lg font-semibold text-ink">{t("empty")}</p>
          <p className="mt-1 text-ink-soft">{tc("comeBack")}</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const name = pick(currentLocale, p.nameRo, p.nameEn);
            const desc = pick(currentLocale, p.descRo, p.descEn);
            return (
              <div
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line-blue bg-white"
                data-testid="product-card"
              >
                <Link href={`/products/${p.slug}`} className="block">
                  <div className="aspect-[4/3] bg-ivory-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.imageUrl ?? "/products/feed.svg"}
                      alt={name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </Link>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <span className="text-xs font-semibold uppercase tracking-wide text-wing-blue">
                    {t(`category${p.category}` as "categoryFEED")}
                  </span>
                  <Link href={`/products/${p.slug}`}>
                    <h2 className="font-display text-lg font-bold leading-snug hover:text-wing-orange">
                      {name}
                    </h2>
                  </Link>
                  {desc && <p className="line-clamp-2 text-sm text-ink-soft">{desc}</p>}
                  <div className="mt-auto pt-2">
                    <p className="text-xl font-bold text-wing-orange">
                      {formatMoney(p.priceCents, p.currency, currentLocale)}
                    </p>
                    <p className="mb-2 text-xs text-ink/50">
                      {p.stock > 0 ? t("inStock", { count: p.stock }) : t("outOfStock")}
                    </p>
                    <AddToCartButton productId={p.id} stock={p.stock} compact />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
