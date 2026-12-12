import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import Pager from "@/components/admin/Pager";
import { platformFormat } from "@/lib/platform-time";

import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const PE_PAGINA = 100;
  const t = await getTranslations("admin");
  const currentLocale = await getLocale();

  const logs = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PE_PAGINA,
    take: PE_PAGINA,
  });

  const total = await prisma.auditLog.count();

  return (
    <div>
      <AdminHeader title={t("audit")} />
      <div className="overflow-x-auto rounded-2xl border border-line-blue bg-white">
        <table className="w-full min-w-[36rem] text-sm" data-testid="audit-table">
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-line-blue/60 odd:bg-sky-soft/40 last:border-0">
                <td className="px-4 py-2.5 text-ink-soft">
                  {platformFormat(currentLocale === "ro" ? "ro-RO" : "en-GB", {
                    dateStyle: "short",
                    timeStyle: "medium",
                  }).format(l.createdAt)}
                </td>
                <td className="px-4 py-2.5 font-semibold">{l.action}</td>
                <td className="px-4 py-2.5">{l.actor?.name ?? "system"}</td>
                <td className="px-4 py-2.5 text-ink-soft">
                  {l.entity} {l.entityId ? `#${l.entityId.slice(0, 8)}` : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager page={page} total={total} perPage={PE_PAGINA} label="intrări" />
    </div>
  );
}
