/**
 * Capul paginilor de administrare.
 *
 * Până acum fiecare pagină își scria titlul cum nimerea: unele `text-3xl`,
 * altele `text-2xl sm:text-3xl`, cu marginea de jos diferită de la pagină la
 * pagină, iar butonul „+ nou” plutea lângă titlu. Daniel a cerut ca tema
 * bleu + auriu să intre și în administrare, așa că titlul stă acum în aceeași
 * bandă luminoasă ca paginile publice (`PageHeader`), doar mai scundă —
 * administrarea e unealtă de lucru, nu vitrină, și n-are voie să mănânce
 * jumătate de ecran înainte de primul rând din tabel.
 */
export default function AdminHeader({
  title,
  titleTestid,
  intro,
  children,
}: {
  title: React.ReactNode;
  /** pentru paginile al caror titlu e verificat in teste */
  titleTestid?: string;
  intro?: React.ReactNode;
  /** butoanele din dreapta titlului: „+ nou”, file, căutare */
  children?: React.ReactNode;
}) {
  return (
    <section
      className="mb-6 overflow-hidden rounded-2xl border border-line-blue bg-gradient-to-r from-sky-soft via-ivory to-white"
      data-testid="admin-header"
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl" data-testid={titleTestid}>
            {title}
          </h1>
          {/* accentul auriu de sub titlu, ca pe paginile publice */}
          <span className="mt-2 block h-1 w-12 rounded-full bg-wing-orange" aria-hidden="true" />
          {intro && <div className="mt-2 text-sm text-ink-soft">{intro}</div>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </section>
  );
}
