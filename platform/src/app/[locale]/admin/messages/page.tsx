import { getLocale, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import Pager from "@/components/admin/Pager";
import RowActions from "@/components/admin/RowActions";
import { platformFormat } from "@/lib/platform-time";

import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage({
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
  const PE_PAGINA = 50;
  const currentLocale = await getLocale();

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PE_PAGINA,
    take: PE_PAGINA,
  });

  const total = await prisma.contactMessage.count();

  return (
    <div>
      <AdminHeader title="Mesaje din formularul de contact" />

      {messages.length === 0 ? (
        <p className="text-ink-soft" data-testid="no-messages">
          Niciun mesaj primit.
        </p>
      ) : (
        <div className="space-y-4" data-testid="messages-list">
          {messages.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-line-blue bg-white p-5"
              data-testid="message-row"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display font-bold">{m.subject}</p>
                <RowActions
                  testid="message-row-actions"
                  toggle={{
                    url: `/api/admin/messages/${m.id}`,
                    field: "handled",
                    on: m.handledAt !== null,
                    onLabel: "Redeschide",
                    offLabel: "Rezolvat",
                  }}
                  remove={{
                    url: `/api/admin/messages/${m.id}`,
                    confirm: `Ștergi mesajul de la ${m.email}? Nu se poate da înapoi.`,
                  }}
                />
                <span className="text-xs text-ink-soft">
                  {platformFormat(currentLocale === "ro" ? "ro-RO" : "en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(m.createdAt)}
                </span>
              </div>
              <p className="mt-1 text-sm text-ink-soft">
                {m.name} ·{" "}
                <a href={`mailto:${m.email}`} className="text-wing-blue hover:underline">
                  {m.email}
                </a>
              </p>
              <p className="mt-3 whitespace-pre-wrap text-sm text-ink/80">{m.message}</p>
            </div>
          ))}
        </div>
      )}

      <Pager page={page} total={total} perPage={PE_PAGINA} label="mesaje" />
    </div>
  );
}
