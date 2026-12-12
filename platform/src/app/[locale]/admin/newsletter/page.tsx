import { getLocale, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import Pager from "@/components/admin/Pager";
import RowActions from "@/components/admin/RowActions";
import NewsletterComposer from "@/components/admin/NewsletterComposer";
import { platformFormat } from "@/lib/platform-time";

import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

/**
 * Lista abonatilor la newsletter.
 *
 * Se vede si textul bifat de fiecare, cu data: asta e dovada de consimtamant
 * ceruta de GDPR. Exportul CSV e pentru serviciul de trimitere, cand il alegem.
 */
export default async function AdminNewsletterPage({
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
  const currentLocale = await getLocale();

  const [rows, active, gone] = await Promise.all([
    prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PE_PAGINA,
      take: PE_PAGINA,
    }),
    prisma.newsletterSubscriber.count({ where: { unsubscribedAt: null } }),
    prisma.newsletterSubscriber.count({ where: { unsubscribedAt: { not: null } } }),
  ]);

  const fmt = platformFormat(currentLocale === "ro" ? "ro-RO" : "en-GB", {
    dateStyle: "short",
    timeStyle: "short",
  });

  const total = await prisma.newsletterSubscriber.count();
  const campanii = await prisma.newsletterCampaign.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <div>
      <AdminHeader title="Abonați la newsletter">
        {/* descarcare de fisier, nu navigare: <Link> ar incerca sa randeze o pagina */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/api/admin/newsletter/export"
          data-testid="newsletter-export"
          className="rounded-xl border border-line-blue px-4 py-2 text-sm font-semibold text-wing-blue hover:border-wing-blue"
        >
          ↓ Descarcă CSV
        </a>
      </AdminHeader>

      <p className="mb-5 text-ink/70" data-testid="newsletter-counts">
        <strong>{active}</strong> abonați activi · {gone} dezabonați
      </p>

      <div className="mb-6">
        <NewsletterComposer abonati={active} />
      </div>

      {campanii.length > 0 && (
        <section className="mb-8" data-testid="newsletter-campaigns">
          <h2 className="font-display mb-3 text-xl font-bold">Ce s-a trimis</h2>
          <div className="overflow-hidden rounded-2xl border border-line-blue bg-white">
            <table className="w-full text-sm">
              <tbody>
                {campanii.map((c) => (
                  <tr key={c.id} className="border-b border-line-blue/60 odd:bg-sky-soft/40 last:border-0" data-testid="campaign-row">
                    <td className="px-4 py-3">
                      <span className="font-semibold">{c.subjectRo}</span>
                      <div className="text-xs text-ink-soft">{fmt.format(c.createdAt)}</div>
                    </td>
                    <td className="px-4 py-3 text-ink/70">
                      {c.status === "SENDING" ? "se trimite…" : c.status === "SENT" ? "trimis" : "oprit"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-end text-ink/70">
                      {c.sent} din {c.total}
                      {c.failed > 0 && <span className="text-wing-red"> · {c.failed} eșuate</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {rows.length === 0 ? (
        <p className="text-ink-soft" data-testid="no-subscribers">
          Nimeni abonat deocamdată.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line-blue bg-white">
          <table className="w-full text-sm" data-testid="subscribers-table">
            <thead className="border-b border-line-blue text-start text-ink-soft">
              <tr>
                <th className="px-4 py-3">E-mail</th>
                <th className="px-4 py-3">Limbă</th>
                <th className="px-4 py-3">Acord dat la</th>
                <th className="px-4 py-3">Stare</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line-blue/60" data-testid="subscriber-row">
                  <td className="px-4 py-3 font-medium">{r.email}</td>
                  <td className="px-4 py-3 uppercase text-ink-soft">{r.locale}</td>
                  <td className="px-4 py-3 text-ink-soft" title={r.consentText}>
                    {fmt.format(r.consentAt)}
                  </td>
                  <td className="px-4 py-3">
                    {r.unsubscribedAt ? (
                      <span className="text-ink-soft">dezabonat {fmt.format(r.unsubscribedAt)}</span>
                    ) : (
                      <span className="font-semibold text-green-700">activ</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <RowActions
                      testid="subscriber-row-actions"
                      remove={{
                        url: `/api/admin/newsletter/${r.id}`,
                        confirm: `Ștergi definitiv abonatul ${r.email}? Nu se poate da înapoi.`,
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pager page={page} total={total} perPage={PE_PAGINA} label="abonați" />
    </div>
  );
}
