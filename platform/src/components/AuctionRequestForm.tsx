"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

/**
 * „Vreau să organizez o licitație" — cererea unui crescător, de pe prima pagină.
 *
 * Cere strictul necesar ca să poți suna omul: nume, telefon, e-mail și de unde
 * este. Restul se discută la telefon, cum face și clientul acum.
 */
export default function AuctionRequestForm() {
  const t = useTranslations("home");
  const locale = useLocale();
  // Clientul: „se dă click pe buton și deschide formularul", ca pe voiajor.net
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", place: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const set = (key: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFields({});
    try {
      const res = await fetch("/api/auction-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, locale }),
      });
      const data = await res.json();
      if (data.ok) {
        setDone(true);
        setForm({ name: "", phone: "", email: "", place: "" });
      } else if (data.fields) {
        setFields(data.fields);
      } else if (res.status === 429) {
        setError(t("organizeTooMany"));
      } else {
        setError(t("organizeError"));
      }
    } catch {
      setError(t("organizeError"));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <p className="rounded-xl border border-line-blue bg-white p-4 text-sm font-semibold" data-testid="organize-done">
        {t("organizeDone")}
      </p>
    );
  }

  const input =
    "mt-1 w-full rounded-xl border border-line-blue bg-white px-3 py-2.5 text-sm text-ink outline-none placeholder:text-ink/40 focus:border-wing-blue";

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-testid="organize-open"
        className="rounded-xl bg-wing-orange px-7 py-3.5 font-bold text-white shadow-sm transition-colors hover:bg-gold-deep"
      >
        {t("organizeCta")} →
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3" data-testid="organize-form">
      {(
        [
          ["name", t("organizeName"), "text", "organize-name"],
          ["phone", t("organizePhone"), "tel", "organize-phone"],
          ["email", t("organizeEmail"), "email", "organize-email"],
          ["place", t("organizePlace"), "text", "organize-place"],
        ] as const
      ).map(([key, label, type, testid]) => (
        <label key={key} className="block text-sm font-medium text-ink">
          {label} <span className="font-bold text-wing-red">*</span>
          <input
            type={type}
            required
            value={form[key]}
            onChange={(e) => set(key, e.target.value)}
            data-testid={testid}
            className={input}
          />
          {fields[key] && (
            <span className="mt-1 block text-xs text-wing-red">{fields[key]}</span>
          )}
        </label>
      ))}
      {error && <p className="text-sm text-wing-red">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        data-testid="organize-submit"
        className="w-full rounded-xl bg-wing-orange px-5 py-3 font-bold text-white transition-colors hover:bg-gold-deep disabled:opacity-50"
      >
        {busy ? "…" : t("organizeCta")}
      </button>
    </form>
  );
}
