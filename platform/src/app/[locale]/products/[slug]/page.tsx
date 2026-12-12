import { notFound } from "next/navigation";
import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { getEurRate } from "@/lib/fx";
import { equivalentLabel } from "@/lib/fx-math";
import { Link } from "@/i18n/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import ZoomableImage from "@/components/ZoomableImage";
import { pick } from "@/lib/locales";
import { Semn } from "@/components/Semne";
import { ShopBenefits, ShopBreadcrumb, SHOP_LAT } from "@/components/ShopChrome";

export const dynamic = "force-dynamic";

const POZA_IMPLICITA = "/products/feed.svg";

/**
 * Pagina unui produs, după macheta clientului: bandă de navigare, banderolă cu
 * categoria și denumirea, apoi trei zone — „stânga: fotografia produsului;
 * centru: denumirea, descrierea… dreapta: producătorul, prețul, stocul și zona
 * de cumpărare".
 *
 * Sub `lg` coloanele devin `contents`, iar cardurile se așază cu `order-…` în
 * ordinea cerută pentru telefon: poza, prețul și butonul de cumpărare,
 * descrierea, produsele similare. Panoul de cumpărare trebuie „să fie vizibil
 * imediat, fără ca utilizatorul să fie nevoit să deruleze pagina".
 */
export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("products");
  const tn = await getTranslations("nav");
  const currentLocale = await getLocale();

  const product = await prisma.product.findFirst({ where: { slug, active: true } });
  if (!product) notFound();

  const [similare, eurRate] = await Promise.all([
    // „produsele trebuie selectate automat din aceeași categorie"
    prisma.product.findMany({
      where: { active: true, category: product.category, id: { not: product.id } },
      orderBy: [{ sortIdx: "asc" }, { nameRo: "asc" }],
      take: 4,
    }),
    getEurRate(),
  ]);

  const name = pick(currentLocale, product.nameRo, product.nameEn);
  const desc = pick(currentLocale, product.descRo, product.descEn);
  const categorie = t(`category${product.category}` as "categoryFEED");
  const poza = product.imageUrl ?? POZA_IMPLICITA;
  const equiv = eurRate
    ? equivalentLabel(product.priceCents, product.currency, currentLocale, eurRate)
    : null;
  const inStoc = product.stock > 0;
  const coloana = "contents lg:block lg:space-y-6";

  return (
    <>
      <ShopBreadcrumb
        homeLabel={tn("home")}
        productsLabel={tn("products")}
        categoryLabel={categorie}
        categoryHref={`/products?cat=${product.category}`}
        name={name}
      />

      {/* Banderola: categoria deasupra titlului, cum cere clientul. */}
      <div className="border-b border-line-blue bg-gradient-to-r from-sky-deep via-sky-soft to-white">
        <div className={`${SHOP_LAT} py-5`}>
          <span className="rounded-full bg-wing-blue px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-white">
            {categorie}
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-ink" data-testid="product-title">
            {name}
          </h1>
        </div>
      </div>

      <div className={`${SHOP_LAT} py-6`}>
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_22rem]">
          {/* Stânga: fotografia, cu mărire la clic. */}
          <div className={`${coloana} lg:col-start-1 lg:row-start-1`}>
            <div className="order-1 overflow-hidden rounded-2xl border border-line-blue bg-white p-3 shadow-sm lg:order-none">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ivory-soft">
                <ZoomableImage
                  src={poza}
                  alt={name}
                  testid="product-photo"
                  className="absolute inset-0 h-full w-full object-contain p-2"
                />
              </div>
              <p className="mt-2 text-center text-xs text-ink-soft">{t("zoomHint")}</p>
            </div>
          </div>

          {/* Centru: descrierea întreagă a administratorului. */}
          <div
            className={`${coloana} lg:col-span-2 lg:col-start-1 lg:row-start-2 xl:col-span-1 xl:col-start-2 xl:row-start-1`}
          >
            <section
              className="order-3 rounded-2xl border border-line-blue bg-white p-5 shadow-sm lg:order-none"
              data-testid="product-description"
            >
              <h2 className="font-display mb-1 flex items-center gap-2 text-lg font-bold text-ink">
                <span className="text-wing-orange" aria-hidden="true">
                  <Semn name="info" size={20} />
                </span>
                {t("aboutProduct")}
              </h2>
              <div className="mb-4 h-0.5 w-12 rounded-full bg-wing-orange" aria-hidden="true" />
              {desc ? (
                <div className="space-y-3 leading-relaxed text-ink-soft">
                  {desc
                    .split(/\n{2,}|\r\n\r\n/)
                    .map((p) => p.trim())
                    .filter(Boolean)
                    .map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                </div>
              ) : (
                <p className="text-ink-soft">{t("noDescription")}</p>
              )}

              <dl className="mt-5 overflow-hidden rounded-xl border border-line-blue">
                <Rand label={t("categoryLabel")} value={categorie} />
                <Rand
                  label={t("availability")}
                  value={inStoc ? t("inStock", { count: product.stock }) : t("outOfStock")}
                />
              </dl>
            </section>
          </div>

          {/* Dreapta: prețul, stocul și cumpărarea. */}
          <div
            className={`${coloana} lg:col-start-2 lg:row-start-1 xl:col-start-3 xl:row-start-1`}
          >
            <section
              className="order-2 rounded-2xl border border-line-blue bg-white p-5 shadow-sm lg:order-none"
              data-testid="product-buy"
            >
              <p
                className="font-display text-3xl font-bold text-wing-orange"
                data-testid="product-price"
              >
                {formatMoney(product.priceCents, product.currency, currentLocale)}
              </p>
              {equiv && <p className="mt-1 text-sm font-semibold text-ink-soft">{equiv}</p>}

              <p
                className={`mt-3 flex items-center gap-2 text-sm font-semibold ${
                  inStoc ? "text-mark-green" : "text-ink-soft"
                }`}
                data-testid="product-stock"
              >
                <span
                  className={`h-2 w-2 rounded-full ${inStoc ? "bg-mark-green" : "bg-ink/30"}`}
                  aria-hidden="true"
                />
                {inStoc ? t("inStock", { count: product.stock }) : t("outOfStock")}
              </p>

              <div className="mt-4 border-t border-line-blue pt-4">
                <AddToCartButton productId={product.id} stock={product.stock} />
              </div>

              <Link
                href="/cart"
                className="mt-3 block rounded-xl border border-line-blue bg-sky-soft py-2.5 text-center text-sm font-semibold text-ink hover:bg-sky-deep"
                data-testid="go-to-cart"
              >
                {t("goToCart")}
              </Link>
            </section>
          </div>
        </div>

        {/* Produse similare: 4 pe rând pe calculator, fiecare cu „Vezi produsul". */}
        {similare.length > 0 && (
          <section className="mt-10" data-testid="similar-products">
            <h2 className="font-display text-xl font-bold text-ink">{t("similar")}</h2>
            <div className="mb-4 mt-2 h-0.5 w-12 rounded-full bg-wing-orange" aria-hidden="true" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {similare.map((s) => {
                const sName = pick(currentLocale, s.nameRo, s.nameEn);
                return (
                  <Link
                    key={s.id}
                    href={`/products/${s.slug}`}
                    data-testid="similar-card"
                    className="flex flex-col overflow-hidden rounded-2xl border border-line-blue bg-white shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-[4/3] bg-ivory-soft">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={s.imageUrl ?? POZA_IMPLICITA}
                        alt={sName}
                        className="absolute inset-0 h-full w-full object-contain p-3"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-1 p-4">
                      <h3 className="font-display font-bold leading-snug text-ink">{sName}</h3>
                      <p className="font-bold text-wing-orange">
                        {formatMoney(s.priceCents, s.currency, currentLocale)}
                      </p>
                      <p
                        className={`text-xs font-semibold ${
                          s.stock > 0 ? "text-mark-green" : "text-ink-soft"
                        }`}
                      >
                        {s.stock > 0 ? t("inStock", { count: s.stock }) : t("outOfStock")}
                      </p>
                      <span className="mt-auto pt-2 text-sm font-semibold text-wing-blue">
                        {t("viewProduct")}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <ShopBenefits
          className="mt-10"
          delivery={t("benefitDelivery")}
          payment={t("benefitPayment")}
          quality={t("benefitQuality")}
          advice={t("benefitAdvice")}
        />

        <Link
          href="/products"
          className="mt-6 inline-block text-sm font-semibold text-ink-soft hover:text-wing-orange"
        >
          {t("backToList")}
        </Link>
      </div>
    </>
  );
}

function Rand({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-line-blue/60 px-4 py-2.5 text-sm last:border-0 odd:bg-sky-soft/50">
      <dt className="font-semibold text-ink">{label}</dt>
      <dd className="text-end text-ink-soft">{value}</dd>
    </div>
  );
}
