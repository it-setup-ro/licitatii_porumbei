import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/db";
import RecordEditor from "@/components/admin/RecordEditor";

import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

const LABELS: Record<string, string> = {
  regulament: "Regulament",
  "info-licitatii": "Informații licitații",
  "alte-info": "Alte informații",
  "transport-agenti": "Transport și Agenți",
  "despre-noi": "Despre noi",
  contact: "Contact",
  "termeni-si-conditii": "Termeni și condiții",
  "politica-de-confidentialitate": "Politica de confidențialitate",
};

export default async function AdminContentPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ slug?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;

  const pages = await prisma.contentPage.findMany({ orderBy: { slug: "asc" } });
  const active = pages.find((p) => p.slug === sp.slug) ?? pages[0];

  return (
    <div>
      <AdminHeader title="Pagini de conținut" />

      <div className="mb-6 flex flex-wrap gap-2">
        {pages.map((p) => (
          <a
            key={p.slug}
            href={`?slug=${p.slug}#editor`}
            data-testid={`content-tab-${p.slug}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              active?.slug === p.slug
                ? "bg-ink text-ivory"
                : "border border-line-blue bg-white hover:border-ink/40"
            }`}
          >
            {LABELS[p.slug] ?? p.slug}
          </a>
        ))}
      </div>

      {active && (
        <RecordEditor
          key={active.slug}
          endpoint="/api/admin/content"
          title={LABELS[active.slug] ?? active.slug}
          initial={{
            slug: active.slug,
            titleRo: active.titleRo,
            titleEn: active.titleEn,
            bodyRo: active.bodyRo,
            bodyEn: active.bodyEn,
          }}
          fields={[
            { key: "titleRo", label: "Titlu (RO)", type: "text", required: true },
            { key: "titleEn", label: "Titlu (EN)", type: "text", required: true },
            {
              key: "bodyRo",
              label: "Conținut (RO)",
              type: "rich",
              rows: 14,
              required: true,
              hint: "Selectează textul și apasă butoanele de deasupra casetei. Rând gol între paragrafe.",
            },
            { key: "bodyEn", label: "Conținut (EN)", type: "rich", rows: 14, required: true },
          ]}
        />
      )}
    </div>
  );
}
