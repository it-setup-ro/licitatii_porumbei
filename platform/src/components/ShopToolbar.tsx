"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Semn } from "./Semne";

/**
 * Bara de sub categorii: sortarea, disponibilitatea și comutatorul
 * Grilă / Listă.
 *
 * Clientul (modificari.docx): „filtrele trebuie să funcționeze efectiv și să
 * actualizeze lista de produse fără să fie necesară reîncărcarea manuală a
 * paginii". Alegerile stau în adresa paginii (`sort`, `avail`, `view`), iar
 * `router.push` cere pagina din nou de la server — lista e randată pe server,
 * deci nu avem ce ține în browser. Așa rămâne și la revenire în pagină sau la
 * trimiterea linkului mai departe.
 */
export default function ShopToolbar({
  sort,
  avail,
  view,
}: {
  sort: string;
  avail: string;
  view: "grid" | "list";
}) {
  const t = useTranslations("products");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const schimba = (cheie: string, valoare: string, implicit: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    if (valoare === implicit) sp.delete(cheie);
    else sp.set(cheie, valoare);
    const q = sp.toString();
    router.push(q ? `${pathname}?${q}` : pathname);
  };

  const select =
    "rounded-xl border border-line-blue bg-white px-3 py-2 text-sm font-semibold text-ink outline-none focus:border-wing-blue";

  return (
    <div className="flex flex-wrap items-center gap-3" data-testid="shop-toolbar">
      <label className="flex items-center gap-2 text-sm text-ink-soft">
        {t("sortBy")}
        <select
          value={sort}
          data-testid="sort-select"
          onChange={(e) => schimba("sort", e.target.value, "rec")}
          className={select}
        >
          <option value="rec">{t("sortRecommended")}</option>
          <option value="price-asc">{t("sortPriceAsc")}</option>
          <option value="price-desc">{t("sortPriceDesc")}</option>
          <option value="new">{t("sortNewest")}</option>
          <option value="name">{t("sortName")}</option>
        </select>
      </label>

      <label className="flex items-center gap-2 text-sm text-ink-soft">
        {t("availability")}
        <select
          value={avail}
          data-testid="avail-select"
          onChange={(e) => schimba("avail", e.target.value, "all")}
          className={select}
        >
          <option value="all">{t("availAll")}</option>
          <option value="in">{t("availIn")}</option>
          <option value="out">{t("availOut")}</option>
        </select>
      </label>

      <div className="ms-auto flex items-center gap-1 rounded-xl border border-line-blue bg-white p-1">
        {(["grid", "list"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => schimba("view", v, "grid")}
            aria-pressed={view === v}
            title={v === "grid" ? t("viewGrid") : t("viewList")}
            data-testid={`view-${v}`}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              view === v
                ? "bg-wing-orange text-white"
                : "text-ink-soft hover:bg-sky-soft hover:text-ink"
            }`}
          >
            <Semn name={v === "grid" ? "grila" : "lista"} size={16} />
            <span className="hidden sm:inline">{v === "grid" ? t("viewGrid") : t("viewList")}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
