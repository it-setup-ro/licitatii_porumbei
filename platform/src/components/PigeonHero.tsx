import { Link } from "@/i18n/navigation";
import { Porumbel, Semn } from "./Semne";

/**
 * Capul paginii unui porumbel, după macheta clientului: o bandă bleumarin de
 * navigare și, sub ea, banderola de identificare — lotul, numele, originea,
 * seria inelului și starea licitației.
 *
 * Clientul: „imediat sub meniu se introduce o bandă bleumarin, pe întreaga
 * lățime a paginii”. De aceea cele două benzi stau în afara coloanei de
 * conținut, nu înăuntrul ei.
 */

/** Lățimea comună a paginii porumbelului: trei coloane încap doar pe lat. */
export const LAT = "mx-auto w-full max-w-[88rem] px-4";

function Sageata() {
  return (
    <span aria-hidden="true" className="text-white/40">
      ›
    </span>
  );
}

export function PigeonBreadcrumb({
  homeLabel,
  auctionsLabel,
  saleHref,
  saleTitle,
  lotLabelText,
  pigeonName,
  whenLabel,
}: {
  homeLabel: string;
  auctionsLabel: string;
  /** licitația pe loturi din care face parte porumbelul, dacă există */
  saleHref: string | null;
  saleTitle: string | null;
  lotLabelText: string | null;
  pigeonName: string;
  /** „S-a încheiat: …” / „Se încheie: …” / „Începe: …”, gata formatat */
  whenLabel: string | null;
}) {
  return (
    <div className="bg-ink text-white">
      <nav
        className={`${LAT} flex flex-wrap items-center gap-x-2 gap-y-1 py-2.5 text-sm`}
        data-testid="lot-breadcrumb"
      >
        <Link href="/" aria-label={homeLabel} className="text-white/70 hover:text-white">
          <Semn name="acasa" size={16} />
        </Link>
        <Sageata />
        <Link href="/auctions" className="text-white/70 hover:text-white">
          {auctionsLabel}
        </Link>
        {saleHref && saleTitle && (
          <>
            <Sageata />
            <Link href={saleHref} className="truncate text-white/70 hover:text-white">
              {saleTitle}
            </Link>
          </>
        )}
        <Sageata />
        <span className="font-semibold">
          {lotLabelText && (
            <>
              <span data-testid="lot-label">{lotLabelText}</span>
              <span aria-hidden="true"> – </span>
            </>
          )}
          {pigeonName}
        </span>
        {whenLabel && (
          <span
            className="flex items-center gap-2 text-white/80 lg:ms-auto"
            data-testid="lot-when"
          >
            <Semn name="calendar" size={16} />
            {whenLabel}
          </span>
        )}
      </nav>
    </div>
  );
}

export function PigeonBanner({
  lotLabelText,
  name,
  origin,
  ring,
  sexLabel,
  status,
  statusLabel,
}: {
  lotLabelText: string | null;
  name: string;
  /** „Din «FORO» × «DINA»” — rândul scurt scris de crescător */
  origin: string | null;
  ring: string;
  sexLabel: string;
  status: string;
  statusLabel: string;
}) {
  const stare =
    status === "LIVE"
      ? "bg-wing-red text-white"
      : status === "CLOSED"
        ? "bg-ink text-white ring-2 ring-wing-orange"
        : "bg-gold-soft text-ink ring-1 ring-wing-orange";

  return (
    <div className="relative overflow-hidden border-b border-line-blue bg-gradient-to-r from-sky-deep via-sky-soft to-white">
      {/* Porumbelul din fundal: discret, ca să nu intre peste scris. */}
      <Porumbel
        size={160}
        className="pointer-events-none absolute -top-4 end-6 hidden text-wing-blue/15 lg:block"
      />
      <div
        className={`${LAT} relative flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:gap-8`}
      >
        <div className="min-w-0 lg:flex-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {lotLabelText && (
              <span className="rounded-full bg-wing-orange px-4 py-1.5 font-display text-lg font-bold text-white shadow-sm">
                {lotLabelText}
              </span>
            )}
            <h1 className="font-display text-3xl font-bold text-ink" data-testid="lot-title">
              {name}
            </h1>
          </div>
          {origin && (
            <p className="mt-1 text-lg font-medium text-ink-soft" data-testid="lot-tagline">
              {origin}
            </p>
          )}
        </div>

        <p
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold text-ink"
          data-testid="lot-ring"
        >
          <span className="text-wing-blue" data-testid="lot-sex">
            {sexLabel}
          </span>
          <span className="tracking-wide">{ring}</span>
        </p>

        <span
          className={`inline-flex w-fit items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold uppercase tracking-wider ${stare}`}
          data-testid="lot-status"
        >
          {status === "LIVE" ? (
            <span className="live-dot h-2 w-2 rounded-full bg-white" aria-hidden="true" />
          ) : (
            <Semn name={status === "CLOSED" ? "bifa" : "ceas"} size={18} />
          )}
          {statusLabel}
        </span>
      </div>
    </div>
  );
}
