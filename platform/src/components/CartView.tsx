"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money";
import { queueCartUpdate } from "@/lib/cart-client";
import type { CartLine } from "@/lib/cart";
import { pick } from "@/lib/locales";
import { Semn } from "./Semne";

/**
 * Coșul de cumpărături, în tema bleu + auriu.
 *
 * Clientul (modificari.docx): „posibilitatea modificării cantității…
 * posibilitatea eliminării produselor… calcularea automată a subtotalului și
 * totalului". Logica a rămas aceeași; s-au schimbat hainele: carduri albe cu
 * contur bleu, selector de cantitate cu minus și plus, totalul auriu.
 */
export default function CartView({
  lines,
  subtotalCents,
  shippingCents,
  currency,
  isLoggedIn,
  hasStockIssue,
  defaultName,
  defaultPhone,
}: {
  lines: CartLine[];
  subtotalCents: number;
  shippingCents: number;
  currency: string;
  isLoggedIn: boolean;
  hasStockIssue: boolean;
  defaultName: string;
  defaultPhone: string;
}) {
  const t = useTranslations("cart");
  const tp = useTranslations("products");
  const locale = useLocale();
  const router = useRouter();

  const [form, setForm] = useState({
    shippingName: defaultName,
    shippingPhone: defaultPhone,
    shippingAddress: "",
    note: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fmt = (c: number) => formatMoney(c, currency, locale);
  const total = subtotalCents + shippingCents;

  const setQty = async (productId: string, quantity: number) => {
    await queueCartUpdate(productId, quantity);
    router.refresh();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/shop-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    if (data.ok) {
      router.push(`/account/shop-orders/${data.orderId}`);
      router.refresh();
    } else {
      setError(data.error === "OUT_OF_STOCK" ? t("stockChanged") : t("stockChanged"));
      router.refresh();
    }
  };

  if (lines.length === 0) {
    return (
      <div
        className="rounded-3xl border border-line-blue bg-ivory-soft py-16 text-center"
        data-testid="cart-empty"
      >
        <Semn
          name="sacosa"
          size={72}
          strokeWidth={1.2}
          className="mx-auto mb-4 text-wing-blue/30"
        />
        <p className="text-lg font-semibold text-ink">{t("empty")}</p>
        <a
          href={`/${locale}/products`}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-wing-orange px-6 py-2.5 font-bold text-white shadow-sm hover:bg-gold-deep"
        >
          <Semn name="sacosa" size={18} />
          {t("continueShopping")}
        </a>
      </div>
    );
  }

  const input =
    "mt-1 w-full rounded-xl border border-line-blue bg-ivory-soft px-4 py-2.5 outline-none focus:border-wing-blue";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      {/* Liniile din coș */}
      <div className="space-y-3" data-testid="cart-lines">
        {hasStockIssue && (
          <p
            className="rounded-xl border border-wing-orange bg-gold-soft px-4 py-3 text-sm font-semibold text-ink"
            data-testid="stock-warning"
          >
            {t("stockChanged")}
          </p>
        )}
        {lines.map((line) => (
          <div
            key={line.productId}
            className="flex flex-wrap items-center gap-4 rounded-2xl border border-line-blue bg-white p-4 shadow-sm"
            data-testid="cart-line"
          >
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-ivory-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={line.imageUrl ?? "/products/feed.svg"}
                alt=""
                className="absolute inset-0 h-full w-full object-contain p-1"
              />
            </div>
            <div className="min-w-0 flex-1 basis-40">
              <p className="font-display font-bold text-ink">
                {pick(locale, line.nameRo, line.nameEn)}
              </p>
              <p className="text-sm text-ink-soft">{fmt(line.priceCents)}</p>
            </div>
            {/* pe telefon, cantitatea si totalul coboara pe randul lor: numele
                produsului are nevoie de latimea intreaga, altfel se rupe cuvant
                cu cuvant */}
            <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
              <div className="inline-flex items-center rounded-xl border border-line-blue bg-white">
                <button
                  type="button"
                  onClick={() => setQty(line.productId, Math.max(1, line.quantity - 1))}
                  disabled={line.quantity <= 1}
                  aria-label={tp("qtyDown")}
                  data-testid="cart-qty-minus"
                  className="px-3 py-1.5 text-lg font-bold leading-none text-wing-blue hover:bg-sky-soft disabled:opacity-40"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={line.stock}
                  value={line.quantity}
                  aria-label={t("quantity")}
                  data-testid="cart-qty"
                  onChange={(e) => setQty(line.productId, Number(e.target.value) || 1)}
                  className="w-12 border-x border-line-blue bg-white py-1.5 text-center font-semibold text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setQty(line.productId, Math.min(line.stock, line.quantity + 1))
                  }
                  disabled={line.quantity >= line.stock}
                  aria-label={tp("qtyUp")}
                  data-testid="cart-qty-plus"
                  className="px-3 py-1.5 text-lg font-bold leading-none text-wing-blue hover:bg-sky-soft disabled:opacity-40"
                >
                  +
                </button>
              </div>
              <p className="font-display font-bold text-ink sm:w-24 sm:text-end">
                {fmt(line.lineTotalCents)}
              </p>
              <button
                onClick={() => setQty(line.productId, 0)}
                data-testid="cart-remove"
                aria-label={t("remove")}
                title={t("remove")}
                className="rounded-lg px-2 py-1.5 text-wing-red hover:bg-wing-red/10"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Sumar + livrare */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-line-blue bg-white p-5 text-sm shadow-sm">
          <div className="flex justify-between">
            <span className="text-ink-soft">{t("subtotal")}</span>
            <span className="font-semibold text-ink" data-testid="cart-subtotal">
              {fmt(subtotalCents)}
            </span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-ink-soft">{t("shipping")}</span>
            <span className="font-semibold text-ink">{fmt(shippingCents)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl border border-wing-orange bg-gold-soft px-4 py-3 text-lg">
            <span className="font-bold text-ink">{t("total")}</span>
            <span className="font-display font-bold text-wing-orange" data-testid="cart-total">
              {fmt(total)}
            </span>
          </div>
        </div>

        {isLoggedIn ? (
          <form
            onSubmit={submit}
            className="space-y-3 rounded-2xl border border-line-blue bg-white p-5 shadow-sm"
            data-testid="checkout-form"
          >
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-ink">
              <span className="text-wing-orange" aria-hidden="true">
                <Semn name="camion" size={20} />
              </span>
              {t("shippingData")}
            </h2>
            <div className="h-0.5 w-12 rounded-full bg-wing-orange" aria-hidden="true" />
            <label className="block text-sm">
              <span className="font-medium">{t("name")}</span>
              <input
                required
                data-testid="ship-name"
                value={form.shippingName}
                onChange={(e) => setForm((f) => ({ ...f, shippingName: e.target.value }))}
                className={input}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">{t("phone")}</span>
              <input
                required
                data-testid="ship-phone"
                value={form.shippingPhone}
                onChange={(e) => setForm((f) => ({ ...f, shippingPhone: e.target.value }))}
                className={input}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">{t("address")}</span>
              <textarea
                required
                rows={3}
                data-testid="ship-address"
                value={form.shippingAddress}
                onChange={(e) => setForm((f) => ({ ...f, shippingAddress: e.target.value }))}
                className={input}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">{t("note")}</span>
              <textarea
                rows={2}
                data-testid="ship-note"
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                className={input}
              />
            </label>
            {error && (
              <p
                className="rounded-lg bg-wing-red/10 px-3 py-2 text-sm text-wing-red"
                data-testid="checkout-error"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              data-testid="place-order"
              className="w-full rounded-xl bg-wing-orange py-3 font-bold text-white shadow-sm hover:bg-gold-deep disabled:opacity-50"
            >
              {t("placeOrder")}
            </button>
          </form>
        ) : (
          <a
            href={`/${locale}/login`}
            data-testid="cart-login"
            className="block rounded-xl bg-ink px-6 py-3 text-center font-bold text-white hover:bg-wing-orange"
          >
            {t("loginRequired")}
          </a>
        )}

        <a
          href={`/${locale}/products`}
          className="block text-center text-sm font-semibold text-ink-soft hover:text-wing-orange"
        >
          {t("continueShopping")}
        </a>
      </div>
    </div>
  );
}
