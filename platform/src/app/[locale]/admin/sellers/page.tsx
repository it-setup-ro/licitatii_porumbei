import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import ModerationButtons from "@/components/admin/ModerationButtons";

import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

export default async function AdminSellersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");

  const pending = await prisma.user.findMany({
    where: { sellerStatus: "PENDING" },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div>
      <AdminHeader title={t("pendingSellers")} />
      {pending.length === 0 ? (
        <p className="text-ink-soft" data-testid="no-pending-sellers">
          {t("noPending")}
        </p>
      ) : (
        <div className="space-y-4">
          {pending.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line-blue bg-white p-5"
              data-testid="pending-seller-row"
            >
              <div className="text-sm">
                <p className="font-display text-base font-bold">{u.name}</p>
                <p className="text-ink-soft">{u.email}</p>
                <p className="mt-1 text-ink/80">
                  {u.sellerCompany} · {u.sellerCui ?? "—"} · {u.sellerIban}
                </p>
              </div>
              <ModerationButtons
                endpoint={`/api/admin/sellers/${u.id}`}
                approveAction="APPROVE"
                rejectAction="REJECT"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
