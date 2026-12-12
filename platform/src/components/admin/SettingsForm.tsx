"use client";

import { useState } from "react";
import MediaPicker, { type PickedMedia } from "@/components/MediaPicker";
import { useTranslations } from "next-intl";
import type { PlatformSettings } from "@/lib/settings";

/**
 * Panoul de setari platforma (client-decisions.md §G).
 * Grupat pe taburi; salveaza doar cheile modificate; audit trail pe server.
 */

type FieldDef = {
  key: keyof PlatformSettings;
  label: string;
  /** „money" = suma se scrie in lei (sau euro), desi in baza sta in bani */
  type: "number" | "boolean" | "text" | "select" | "image" | "money";
  options?: string[];
  hint?: string;
};

/**
 * O sumă scrisă în lei (sau euro), ținută în bani.
 *
 * Câmpul are text propriu, ca omul să poată scrie „5.000,50" fără ca valoarea
 * să-i sară sub degete la fiecare tastă; în sus merge mereu suma în bani.
 */
function CampBani({
  id,
  testid,
  cents,
  onChange,
}: {
  id: string;
  testid: string;
  cents: number;
  onChange: (cents: number) => void;
}) {
  const [text, setText] = useState(() => (cents / 100).toString());

  const scrie = (t: string) => {
    setText(t);
    const numar = Number(t.replace(/\s/g, "").replace(",", "."));
    if (t.trim() === "") onChange(0);
    else if (Number.isFinite(numar) && numar >= 0) onChange(Math.round(numar * 100));
  };

  return (
    <input
      id={id}
      data-testid={testid}
      inputMode="decimal"
      value={text}
      onChange={(e) => scrie(e.target.value)}
      className="mt-1 w-full rounded-xl border border-line-blue bg-ivory-soft px-3 py-2 outline-none focus:border-wing-blue"
    />
  );
}

export default function SettingsForm({ initial }: { initial: PlatformSettings }) {
  const t = useTranslations("admin");
  const [values, setValues] = useState<Record<string, unknown>>({ ...initial });
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState(0);

  const groups: { title: string; fields: FieldDef[] }[] = [
    {
      title: t("groupCommercial"),
      fields: [
        { key: "commissionPercent", label: "Comision vânzător (%)", type: "number" },
        { key: "assistedExtraPercent", label: "Extra comision assisted (%)", type: "number" },
        { key: "assistedListingEnabled", label: "Assisted listing activ", type: "boolean" },
        { key: "buyerPremiumPercent", label: "Buyer's premium (%)", type: "number" },
        { key: "adminFeeEnabled", label: "Taxă administrativă activă", type: "boolean" },
        { key: "adminFeeCents", label: "Taxă administrativă", type: "money" },
        { key: "platformCurrency", label: "Moneda platformei (RON = lei)", type: "select", options: ["EUR", "RON"] },
        { key: "currencyEquivalentEnabled", label: "Arată echivalentul în cealaltă monedă (lei / €)", type: "boolean" },
        { key: "minStartPriceCents", label: "Preț minim de pornire", type: "money" },
        { key: "shopShippingCents", label: "Transport magazin", type: "money" },
        { key: "defaultDurationDays", label: "Durata licitației (zile)", type: "number" },
        { key: "sellerChoosesDuration", label: "Vânzătorul alege durata", type: "boolean" },
        { key: "reservePriceEnabled", label: "Preț de rezervă permis", type: "boolean" },
      ],
    },
    {
      title: t("groupBidding"),
      fields: [
        { key: "snipeWindowMinutes", label: "Fereastră anti-sniping (min)", type: "number" },
        { key: "extensionMinutes", label: "Prelungire (min)", type: "number" },
        { key: "maxExtensions", label: "Prelungiri maxime (0 = fără limită)", type: "number" },
        { key: "newAccountBidLimitCents", label: "Limită conturi noi (0 = fără limită)", type: "money" },
        { key: "bidGuaranteeEnabled", label: "Garanții de licitare active", type: "boolean" },
        { key: "bidGuaranteeThresholdCents", label: "Prag garanție", type: "money" },
      ],
    },
    {
      title: t("groupShipping"),
      fields: [
        { key: "platformShippingEnabled", label: "Transport asistat de platformă", type: "boolean" },
        { key: "defaultShippingPayer", label: "Cine plătește default", type: "select", options: ["BUYER", "SELLER"] },
        { key: "aftersalesInfertileMonths", label: "Garanție infertil (luni)", type: "number" },
        { key: "aftersalesSickHours", label: "Bolnav la sosire (ore)", type: "number" },
        { key: "aftersalesDeadHours", label: "Mort la sosire (ore)", type: "number" },
        { key: "dnaSexGuaranteeMandatory", label: "Garanție ADN obligatorie la pui", type: "boolean" },
      ],
    },
    {
      title: t("groupComms"),
      fields: [
        { key: "emailEnabled", label: "E-mail activ", type: "boolean" },
        { key: "smsEnabled", label: "SMS activ (pregătit, dezactivat la lansare)", type: "boolean" },
      ],
    },
    {
      // Cerințele clientului din septembrie 2026
      title: "Licitații pe loturi",
      fields: [
        { key: "lotMaxPigeons", label: "Porumbei într-un lot (maximum)", type: "number" },
        { key: "saleMaxLots", label: "Loturi într-o licitație (maximum)", type: "number" },
        {
          key: "endingNoticeMinutes",
          label: "Avizul de final pleacă cu (minute înainte)",
          type: "number",
        },
        {
          key: "endingNoticeGeneralEnabled",
          label: "Avizul de 30 de minute și la cei care n-au licitat (consumă mult din planul de e-mail)",
          type: "boolean",
        },
        {
          key: "accountApprovalRequired",
          label: "Conturile noi așteaptă aprobarea înainte să liciteze",
          type: "boolean",
        },
        {
          key: "breederSelfServiceEnabled",
          label: "Crescătorii își pot pune singuri porumbeii (fluxul vechi)",
          type: "boolean",
        },
      ],
    },
    {
      title: t("groupBrand"),
      fields: [
        { key: "siteName", label: "Numele site-ului", type: "text" },
        {
          /*
            Clientul a schimbat poza de aici si a asteptat sa se schimbe si prima
            pagina — dar prima pagina avea poza scrisa in cod. Acum sunt doua
            setari, scrise pe fata: una pentru prima pagina, una pentru licitatii.
          */
          key: "homeHeroUrl",
          label: "Fundalul primei pagini",
          type: "image",
          hint: "Fotografia mare din capul primei pagini, sub titlu. Goala = se foloseste cea din pachetul initial.",
        },
        {
          key: "homeHeroDarkness",
          label: "Intunecarea pozei de pe prima pagina (%)",
          type: "number",
          hint: "Peste fotografie se pune un voal bleumarin, ca sa se citeasca scrisul alb. 0 = fara voal (poza exact cum e, dar scrisul poate fi greu de citit), 15 = implicit, 60 = foarte inchis. Pe calculator voalul e mai apasat in stinga, unde cade textul, si se stinge spre dreapta.",
        },
        {
          key: "saleHeroUrl",
          label: "Fundalul paginii de licitație",
          type: "image",
          hint: "Imaginea de fundal din capul paginii unei licitații (cer, hulubărie). Una pentru toți crescătorii; goală = degrade de culoare.",
        },
        { key: "blogEnabled", label: "Blog activ", type: "boolean" },
        { key: "fancyCategoryEnabled", label: "Categoria ornament activă", type: "boolean" },
      ],
    },
    {
      // Apar in subsolul site-ului. Lasate goale, randurile nu se afiseaza.
      title: "Contact & rețele",
      fields: [
        { key: "contactEmail", label: "E-mail de contact", type: "text" },
        { key: "contactPhone", label: "Telefon", type: "text" },
        { key: "contactCity", label: "Localitate", type: "text" },
        {
          key: "contactAddress",
          label: "Adresa completă",
          type: "text",
          hint: "Apare în subsol, la Contact. Ex.: Str. Porumbeilor nr. 10, Arad",
        },
        {
          key: "contactSchedule",
          label: "Program de funcționare",
          type: "text",
          hint: "Ex.: Luni–Vineri 9:00–17:00, Sâmbătă 9:00–13:00. Gol = nu se afișează.",
        },
        { key: "facebookUrl", label: "Facebook (link complet)", type: "text" },
        { key: "youtubeUrl", label: "YouTube (link complet)", type: "text" },
        { key: "instagramUrl", label: "Instagram (link complet)", type: "text" },
      ],
    },
    {
      title: t("groupUx"),
      fields: [
        { key: "winAnimationEnabled", label: "Animația stolului la câștig", type: "boolean" },
        { key: "winSoundEnabled", label: "Sunet la câștig (fâlfâit)", type: "boolean" },
        { key: "reviewEditDays", label: "Zile de editare recenzie", type: "number" },
      ],
    },
    {
      title: t("groupBilling"),
      fields: [
        { key: "companyName", label: "Denumire firmă", type: "text" },
        { key: "companyCui", label: "CUI", type: "text" },
        { key: "companyRegCom", label: "Nr. Reg. Com.", type: "text" },
        { key: "companyAddress", label: "Sediu social", type: "text" },
        { key: "companyIban", label: "IBAN", type: "text" },
        { key: "companyBank", label: "Banca", type: "text" },
        { key: "companyVatPayer", label: "Plătitor de TVA", type: "boolean" },
        { key: "invoiceSeries", label: "Serie facturi", type: "text" },
      ],
    },
    {
      // Grup temporar, cât timp platforma e în testare. Când se lansează,
      // comutatorul se pune pe oprit și butonul dispare din pagina Loturi.
      title: "🧪 Unelte de test",
      fields: [
        {
          key: "testShortenEnabled",
          label: "Buton „Închide în 1 minut” în pagina Loturi",
          type: "boolean",
        },
      ],
    },
  ];

  /*
    Daniel, dintr-o poza a ecranului: „aici sa pui lei/euro". Sumele se tineau
    in bani (500000 pentru 5.000 lei), iar omul trebuia sa numere zerourile.
    In baza raman tot in bani — se schimba doar ce scrie si ce se citeste.
  */
  const moneda =
    values.platformCurrency === "RON" ? "lei" : values.platformCurrency === "EUR" ? "€" : String(values.platformCurrency ?? "");

  const setValue = (key: string, value: unknown) => {
    setValues((v) => ({ ...v, [key]: value }));
    setDirty((d) => new Set(d).add(key));
    setSaved(false);
  };

  const save = async () => {
    setBusy(true);
    const updates: Record<string, unknown> = {};
    for (const key of dirty) updates[key] = values[key];
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    });
    const data = await res.json();
    setBusy(false);
    if (data.ok) {
      setDirty(new Set());
      setSaved(true);
    }
  };

  return (
    <div data-testid="settings-form">
      <div className="mb-6 flex flex-wrap gap-2">
        {groups.map((g, i) => (
          <button
            key={g.title}
            onClick={() => setTab(i)}
            data-testid={`settings-tab-${i}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              tab === i ? "bg-ink text-ivory" : "border border-line-blue bg-white hover:border-ink/40"
            }`}
          >
            {g.title}
          </button>
        ))}
      </div>

      <div className="grid gap-4 rounded-2xl border border-line-blue bg-white p-6 sm:grid-cols-2">
        {groups[tab].fields.map((f) => (
          <div key={f.key} className="text-sm">
            <label className="font-medium" htmlFor={`set-${f.key}`}>
              {f.type === "money" ? `${f.label} (${moneda})` : f.label}
            </label>
            {f.type === "image" ? (
              <div className="mt-1">
                {Boolean(values[f.key]) && (
                  // poza de acum, ca omul să vadă ce schimbă
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={String(values[f.key])}
                    alt=""
                    className="mb-2 h-24 w-full rounded-xl object-cover"
                    data-testid={`setting-${f.key}-preview`}
                  />
                )}
                <MediaPicker
                  value={
                    values[f.key]
                      ? ([{ url: String(values[f.key]), type: "IMAGE" }] as PickedMedia[])
                      : []
                  }
                  onChange={(next) => setValue(f.key, next[0]?.url ?? "")}
                  maxFiles={1}
                  allowVideo={false}
                />
              </div>
            ) : f.type === "boolean" ? (
              <div className="mt-1">
                <button
                  id={`set-${f.key}`}
                  data-testid={`setting-${f.key}`}
                  onClick={() => setValue(f.key, !values[f.key])}
                  className={`h-8 w-14 rounded-full p-1 transition-colors ${
                    values[f.key] ? "bg-wing-blue" : "bg-ink/20"
                  }`}
                  role="switch"
                  aria-checked={Boolean(values[f.key])}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white transition-transform ${
                      values[f.key] ? "translate-x-6 rtl:-translate-x-6" : ""
                    }`}
                  />
                </button>
              </div>
            ) : f.type === "money" ? (
              <CampBani
                id={`set-${f.key}`}
                testid={`setting-${f.key}`}
                cents={Number(values[f.key] ?? 0)}
                onChange={(cents) => setValue(f.key, cents)}
              />
            ) : f.type === "select" ? (
              <select
                id={`set-${f.key}`}
                data-testid={`setting-${f.key}`}
                value={String(values[f.key])}
                onChange={(e) => setValue(f.key, e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-blue bg-ivory-soft px-3 py-2 outline-none focus:border-wing-blue"
              >
                {f.options!.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={`set-${f.key}`}
                data-testid={`setting-${f.key}`}
                type={f.type === "number" ? "number" : "text"}
                value={String(values[f.key] ?? "")}
                onChange={(e) =>
                  setValue(f.key, f.type === "number" ? Number(e.target.value) : e.target.value)
                }
                className="mt-1 w-full rounded-xl border border-line-blue bg-ivory-soft px-3 py-2 outline-none focus:border-wing-blue"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-4">
        <button
          onClick={save}
          disabled={busy || dirty.size === 0}
          data-testid="settings-save"
          className="rounded-xl bg-wing-orange px-8 py-2.5 font-bold text-white shadow-sm hover:bg-gold-deep disabled:opacity-40"
        >
          {busy ? "…" : "Save"}
        </button>
        {saved && (
          <p className="text-sm font-semibold text-green-700" data-testid="settings-saved">
            ✓ {t("settingsSaved")}
          </p>
        )}
      </div>
    </div>
  );
}
