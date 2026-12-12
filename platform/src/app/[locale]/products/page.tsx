import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { getEurRate } from "@/lib/fx";
import { equivalentLabel } from "@/lib/fx-math";
import { Link } from "@/i18n/navigation";
import { pick } from "@/lib/locales";
import PageHeader from "@/components/PageHeader";
import { Semn } from "@/components/Semne";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";
import ShopToolbar from "@/components/ShopToolbar";
import { DISPONIBILITATI, SORTARI, type Sortare } from "@/lib/shop-view";
import { ShopBenefits } from "@/components/ShopChrome";

export const dynamic = "force-dynamic";

const CATEGORIES = ["FEED", "SUPPLEMENTS", "ACCESSORIES", "RINGS", "OTHER"] as const;

/** Ordinea produselor pentru fiecare opțiune din „Sortează după". */
const ORDINE: Record<Sortare, Prisma.ProductOrderByWithRelationInput[]> = {
  rec: [{ sortIdx: "asc" }, { nameRo: "asc" }],
  "price-asc": [{ priceCents: "asc" }],
  "price-desc": [{ priceCents: "desc" }],
  new: [{ createdAt: "desc" }],
  name: [{ nameRo: "asc" }],
};

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ cat?: string; sort?: string; avail?: string; view?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("products");
  const tc = await getTranslations("common");
  const currentLocale = await getLocale();
  const sp = await searchParams;

  const cat = CATEGORIES.includes(sp.cat as (typeof CATEGORIES)[number]) ? sp.cat : undefined;
  const sort: Sortare = SORTARI.includes(sp.sort as Sortare) ? (sp.sort as Sortare) : "rec";
  const avail = DISPONIBILITATI.includes(sp.avail as (typeof DISPONIBILITATI)[number])
    ? (sp.avail as (typeof DISPONIBILITATI)[number])
    : "all";
  const view = sp.view === "list" ? "list" : "grid";

  // disponibilitatea taie si lista, si numerele de pe categorii, ca sa nu
  // scrie „Hrana 6" si sa se deschida doua produse
  const stocWhere =
    avail === "in" ? { stock: { gt: 0 } } : avail === "out" ? { stock: { lte: 0 } } : {};

  const [products, perCategorie, eurRate] = await Promise.all([
    prisma.product.findMany({
      where: { active: true, ...stocWhere, ...(cat ? { category: cat } : {}) },
      orderBy: ORDINE[sort],
    }),
    // clientul: „numarul produselor din fiecare categorie trebuie preluat
    // automat din baza de date, nu introdus manual"
    prisma.product.groupBy({
      by: ["category"],
      where: { active: true, ...stocWhere },
      _count: { _all: true },
    }),
    getEurRate(),
  ]);

  const numar = (c?: string) =>
    c
      ? (perCategorie.find((g) => g.category === c)?._count._all ?? 0)
      : perCategorie.reduce((s, g) => s + g._count._all, 0);

  const pastilaActiva = "bg-wing-orange text-white shadow-sm";
  const pastilaInactiva =
    "border border-line-blue bg-white text-ink hover:border-wing-blue hover:bg-sky-soft";

  const carduri: ProductCardData[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: pick(currentLocale, p.nameRo, p.nameEn),
    desc: pick(currentLocale, p.descRo, p.descEn),
    categoryLabel: t(`category${p.category}` as "categoryFEED"),
    priceLabel: formatMoney(p.priceCents, p.currency, currentLocale),
    equivLabel: eurRate
      ? equivalentLabel(p.priceCents, p.currency, currentLocale, eurRate)
      : null,
    stock: p.stock,
    stockLabel:
      p.stock <= 0
        ? t("outOfStock")
        : p.stock <= 3
          ? t("stockLimited", { count: p.stock })
          : t("inStock", { count: p.stock }),
    imageUrl: p.imageUrl,
  }));

  return (
    <div className="mx-auto max-w-[88rem] px-4 py-10">
      <PageHeader title={t("title")} intro={t("subtitle")} icon="sacosa">
        {/* Categoriile: pe telefon se trag lateral, ca sa nu rupa randul. */}
        <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          <Link
            href={{ pathname: "/products", query: pastreaza(sp, {}) }}
            data-testid="cat-all"
            className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              !cat ? pastilaActiva : pastilaInactiva
            }`}
          >
            {t("all")}
            <span className={`text-xs ${!cat ? "text-white/80" : "text-ink-soft"}`}>
              {numar()}
            </span>
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={{ pathname: "/products", query: pastreaza(sp, { cat: c }) }}
              data-testid={`cat-${c.toLowerCase()}`}
              className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                cat === c ? pastilaActiva : pastilaInactiva
              }`}
            >
              {t(`category${c}` as "categoryFEED")}
              <span className={`text-xs ${cat === c ? "text-white/80" : "text-ink-soft"}`}>
                {numar(c)}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-3 border-t border-line-blue pt-3">
          <ShopToolbar sort={sort} avail={avail} view={view} />
        </div>
      </PageHeader>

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
      ) : view === "list" ? (
        <div className="space-y-4" data-testid="product-list">
          {carduri.map((p) => (
            <ProductCard key={p.id} p={p} mode="list" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="product-grid">
          {carduri.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}

      <ShopBenefits
        className="mt-10"
        delivery={t("benefitDelivery")}
        payment={t("benefitPayment")}
        quality={t("benefitQuality")}
        advice={t("benefitAdvice")}
      />
    </div>
  );
}

/**
 * Sortarea, disponibilitatea și modul de afișare rămân alese când se schimbă
 * categoria — clientul: „păstrarea selecției de categorie și filtre la
 * navigare, unde este posibil".
 */
function pastreaza(
  sp: { sort?: string; avail?: string; view?: string },
  extra: Record<string, string>
) {
  const q: Record<string, string> = { ...extra };
  if (sp.sort) q.sort = sp.sort;
  if (sp.avail) q.avail = sp.avail;
  if (sp.view) q.view = sp.view;
  return q;
}
