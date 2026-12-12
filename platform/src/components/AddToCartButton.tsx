"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { queueCartUpdate } from "@/lib/cart-client";
import { Semn } from "./Semne";

/**
 * Butonul auriu „Adaugă în coș" și selectorul de cantitate.
 *
 * Clientul (modificari.docx): „selector de cantitate cu minus și plus",
 * „butonul «Adaugă în coș» auriu, cu pictograma coșului" și, pentru produsele
 * epuizate, „se va afișa «Stoc epuizat», iar butonul va fi dezactivat".
 * Cantitatea nu poate trece de stoc — se taie la `stock` în toate drumurile
 * (tastat, plus, minus), că serverul oricum refuză mai mult.
 */
export default function AddToCartButton({
  productId,
  stock,
  compact = false,
}: {
  productId: string;
  stock: number;
  compact?: boolean;
}) {
  const t = useTranslations("products");
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const add = async () => {
    setBusy(true);
    const data = await queueCartUpdate(productId, qty);
    setBusy(false);
    if (data.ok) {
      setDone(true);
      setTimeout(() => setDone(false), 2500);
      router.refresh(); // actualizeaza numarul din cosul din header
    }
  };

  if (stock <= 0) {
    return (
      <button
        type="button"
        disabled
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-line-blue bg-sky-soft px-4 py-2.5 text-sm font-bold text-ink-soft"
        data-testid="out-of-stock"
      >
        <Semn name="sacosa" size={18} />
        {t("outOfStock")}
      </button>
    );
  }

  const pas = (delta: number) => setQty((q) => Math.max(1, Math.min(stock, q + delta)));

  const stepper = (
    <div className="inline-flex items-center rounded-xl border border-line-blue bg-white">
      <button
        type="button"
        onClick={() => pas(-1)}
        disabled={qty <= 1}
        aria-label={t("qtyDown")}
        data-testid="qty-minus"
        className="px-3 py-2 text-lg font-bold leading-none text-wing-blue hover:bg-sky-soft disabled:opacity-40"
      >
        −
      </button>
      <input
        type="number"
        min={1}
        max={stock}
        value={qty}
        aria-label={t("quantity")}
        data-testid={compact ? "card-qty" : "qty-input"}
        onChange={(e) => setQty(Math.max(1, Math.min(stock, Number(e.target.value) || 1)))}
        className="w-12 border-x border-line-blue bg-white py-2 text-center font-semibold text-ink outline-none [appearance:textfield] focus:bg-sky-soft [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => pas(1)}
        disabled={qty >= stock}
        aria-label={t("qtyUp")}
        data-testid="qty-plus"
        className="px-3 py-2 text-lg font-bold leading-none text-wing-blue hover:bg-sky-soft disabled:opacity-40"
      >
        +
      </button>
    </div>
  );

  const buton = (
    <button
      onClick={add}
      disabled={busy}
      data-testid="add-to-cart"
      className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 font-bold text-white shadow-sm transition-colors disabled:opacity-50 ${
        compact ? "text-sm" : ""
      } ${
        done ? "bg-mark-green" : "bg-wing-orange hover:bg-gold-deep"
      }`}
    >
      {done ? (
        <>
          <Semn name="bifa" size={18} />
          {t("added")}
        </>
      ) : (
        <>
          <Semn name="sacosa" size={18} />
          {t("addToCart")}
        </>
      )}
    </button>
  );

  if (compact) {
    return (
      <div className="flex items-stretch gap-2">
        {stepper}
        {buton}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-ink">{t("quantity")}</span>
        {stepper}
      </div>
      <div className="flex">{buton}</div>
    </div>
  );
}
