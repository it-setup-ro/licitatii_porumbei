import { Semn, type NumeSemn } from "./Semne";

/**
 * Capul paginilor de listă (Licitații, Preț fix, Crescători, Produse).
 *
 * Clientul (modificari.docx): „adăugați un banner elegant… titlul mare,
 * bleumarin, cu un accent auriu… bannerul trebuie să fie luminos și să nu
 * folosească fundaluri întunecate… compact, să nu ocupe prea mult spațiu
 * vertical”. Titlul și textul rămân cele de acum — se schimbă doar hainele —,
 * iar semnul din dreapta e desenat, nu fotografie, ca să nu atârne de nicio
 * poză și să se vadă la fel în toate limbile.
 */
export default function PageHeader({
  title,
  titleTestid,
  intro,
  introTestid,
  icon,
  testid,
  children,
}: {
  title: string;
  /** pentru paginile al caror titlu e verificat in teste (`content-title`) */
  titleTestid?: string;
  intro?: string | null;
  /** la paginile legale, randul „Ultima actualizare" e verificat in teste */
  introTestid?: string;
  icon?: NumeSemn;
  testid?: string;
  /** file, căutare — stau în bandă, pe rândul de jos */
  children?: React.ReactNode;
}) {
  return (
    <section
      className="mb-8 overflow-hidden rounded-3xl border border-line-blue bg-gradient-to-r from-sky-soft via-ivory to-white"
      data-testid={testid ?? "page-header"}
    >
      <div className="flex items-center gap-6 px-6 py-7 sm:px-9 sm:py-9">
        <div className="min-w-0 flex-1">
          <h1
            className="font-display text-3xl font-bold text-ink sm:text-4xl"
            data-testid={titleTestid}
          >
            {title}
          </h1>
          {/* accentul auriu cerut de client, sub titlu */}
          <span className="mt-3 block h-1 w-16 rounded-full bg-wing-orange" aria-hidden="true" />
          {intro && (
            <p className="mt-3 max-w-2xl text-ink-soft" data-testid={introTestid}>
              {intro}
            </p>
          )}
        </div>
        {icon && (
          <Semn
            name={icon}
            size={120}
            strokeWidth={1.1}
            className="hidden text-wing-blue/20 lg:block"
          />
        )}
      </div>
      {children && (
        <div className="border-t border-line-blue bg-white/70 px-6 py-4 sm:px-9">{children}</div>
      )}
    </section>
  );
}
