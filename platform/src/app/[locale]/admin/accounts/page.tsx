import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import Pager from "@/components/admin/Pager";
import { getSettings } from "@/lib/settings";
import AccountReview from "@/components/admin/AccountReview";
import { platformFormat } from "@/lib/platform-time";

import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "PENDING", label: "De aprobat" },
  { key: "REJECTED", label: "Respinse" },
  { key: "APPROVED", label: "Aprobate recent" },
] as const;

/**
 * Conturile noi, de aprobat. Omul vede licitațiile de la început, dar
 * licitează abia după aprobare.
 */
export default async function AdminAccountsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; page?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? "PENDING";
  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const PE_PAGINA = 50;
  const where = {
    accountStatus: tab,
    role: { not: "ADMIN" },
    ...(tab === "APPROVED" ? { accountReviewedAt: { not: null } } : {}),
  };

  const [users, counts, settings] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: tab === "APPROVED" ? { accountReviewedAt: "desc" } : { createdAt: "desc" },
      skip: (page - 1) * PE_PAGINA,
      take: PE_PAGINA,
    }),
    prisma.user.groupBy({
      by: ["accountStatus"],
      where: { role: { not: "ADMIN" } },
      _count: { _all: true },
    }),
    getSettings(),
  ]);
  const total = await prisma.user.count({ where });
  const count = (k: string) => counts.find((c) => c.accountStatus === k)?._count._all ?? 0;

  const dateFmt = platformFormat("ro-RO", { dateStyle: "medium", timeStyle: "short" });

  return (
    <div>
      <AdminHeader title="Conturi" />
      <p className="mb-6 text-sm text-ink-soft">
        Oricine își poate face cont și vedea licitațiile, dar licitează abia după ce îl aprobi.
        {!settings.accountApprovalRequired && (
          <strong className="ms-1 text-wing-orange">
            Aprobarea e oprită din Setări: deocamdată toate conturile pot licita.
          </strong>
        )}
      </p>

      <nav className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <a
            key={t.key}
            href={`?tab=${t.key}`}
            data-testid={`accounts-tab-${t.key.toLowerCase()}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              tab === t.key ? "bg-ink text-ivory" : "border border-line-blue bg-white hover:border-ink/40"
            }`}
          >
            {t.label}
            {t.key !== "APPROVED" && ` (${count(t.key)})`}
          </a>
        ))}
      </nav>

      {users.length === 0 ? (
        <p className="text-ink-soft" data-testid="accounts-empty">
          {tab === "PENDING" ? "Niciun cont nu așteaptă aprobarea." : "Niciun cont aici."}
        </p>
      ) : (
        <div className="space-y-3">
          {users.map((u) => {
            const adresa = [u.addressStreet, u.addressCity, u.addressCounty, u.addressPostalCode, u.addressCountry]
              .filter(Boolean)
              .join(", ");
            return (
              <div
                key={u.id}
                data-testid="account-row"
                className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-line-blue bg-white p-5"
              >
                <div className="min-w-0 text-sm">
                  <p className="font-display text-base font-bold">
                    {u.name}
                    {u.nickname && (
                      <span className="ms-2 font-body text-sm font-normal text-ink-soft">
                        utilizator: <strong>{u.nickname}</strong>
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-ink/70">
                    {u.email}
                    {u.phone ? ` · ${u.phone}` : ""}
                  </p>
                  <p className="text-ink/70">{adresa || <em className="text-ink/40">fără adresă</em>}</p>
                  {u.accountType === "COMPANY" && (
                    <p className="mt-1 text-ink/70" data-testid="account-company">
                      Persoană juridică: <strong>{u.companyName}</strong> · CUI {u.companyCui} · Reg. Com.{" "}
                      {u.companyRegCom} · sediu: {u.companyAddress}
                      {u.companyBank ? ` · ${u.companyBank}` : ""}
                      {u.companyIban ? ` · ${u.companyIban}` : ""}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-ink/40">
                    cont făcut {dateFmt.format(u.createdAt)}
                    {u.accountRejectReason ? ` · motiv respingere: ${u.accountRejectReason}` : ""}
                  </p>
                </div>
                <AccountReview userId={u.id} status={u.accountStatus} />
              </div>
            );
          })}
        </div>
      )}

      <Pager page={page} total={total} perPage={PE_PAGINA} params={{ tab }} label="conturi" />
    </div>
  );
}
