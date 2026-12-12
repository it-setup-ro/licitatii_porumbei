/**
 * Semnele desenate ale site-ului (meniu, bannere, file).
 *
 * Clientul le cere peste tot („pictograme simple și ușor de recunoscut”), iar
 * noi le ținem într-un singur loc: linii subțiri, aceeași grosime, culoarea
 * moștenită din text — așa se potrivesc și pe fundal alb, și pe bleu, și pe
 * auriu, fără să aducem o bibliotecă întreagă pentru câteva semne.
 */
export const SEMNE = {
  acasa: ["M3 10.5 12 3l9 7.5", "M5 9.5V21h14V9.5", "M10 21v-6h4v6"],
  articole: [
    "M3 5h12v15H4a1 1 0 0 1-1-1z",
    "M15 9h5v9a2 2 0 0 1-2 2h-3",
    "M6 9h6M6 13h6M6 17h4",
  ],
  cupa: [
    "M7 4h10v4a5 5 0 0 1-10 0z",
    "M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10",
    "M17 5h3v1.5A3.5 3.5 0 0 1 16.5 10",
    "M12 13v4M8.5 20h7",
  ],
  oameni: [
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7",
    "M2.5 20c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5",
    "M17 5.2a3.2 3.2 0 0 1 0 6.1",
    "M18.5 14.4c2 .7 3 2.3 3 5.6",
  ],
  ciocanel: ["M12.5 3.5 8 8l4.5 4.5L17 8z", "m10.2 10.2-6 6", "M3 21h9"],
  eticheta: ["M3 3h8l10 10-8 8L3 11z", "M7.5 7.5h.01"],
  sacosa: ["M6 7h12l1 13H5z", "M9 10V6a3 3 0 0 1 6 0v4"],
  /* file de stare: în direct, programat, încheiat */
  unde: [
    "M13.5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0",
    "M8.5 8.5a5 5 0 0 0 0 7",
    "M15.5 8.5a5 5 0 0 1 0 7",
    "M5.5 5.5a9 9 0 0 0 0 13",
    "M18.5 5.5a9 9 0 0 1 0 13",
  ],
  ceas: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18", "M12 7v5l3 2"],
  bifa: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18", "m8 12 3 3 5-6"],
  /* pagina porumbelului: data din banda de sus, fisa, transportul */
  calendar: ["M4 6h16v15H4z", "M4 10h16", "M8 3v4M16 3v4"],
  info: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18", "M12 11v5", "M12 7.6h.01"],
  camion: [
    "M2 6h11v10H2z",
    "M13 9h4l3 3.5V16h-7z",
    "M7.5 18.5a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0",
    "M19.6 18.5a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0",
  ],
  /* magazinul: comutatorul Grilă / Listă de deasupra produselor */
  grila: ["M4 4h7v7H4z", "M13 4h7v7h-7z", "M4 13h7v7H4z", "M13 13h7v7h-7z"],
  lista: ["M4 6h3v3H4z", "M4 15h3v3H4z", "M10 7.5h10", "M10 16.5h10"],
} as const;

export type NumeSemn = keyof typeof SEMNE;

export function Semn({
  name,
  size = 17,
  strokeWidth = 1.9,
  className = "",
}: {
  name: NumeSemn;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {SEMNE[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * Porumbelul decorativ, pentru paginile fără rezultate și pentru bannere.
 *
 * E desenat plin, nu din linii: la mărimea asta un contur subțire nu se mai
 * citea a porumbel (am probat trei variante pe ecran), în timp ce silueta
 * plină se recunoaște dintr-o privire.
 */
export function Porumbel({ size = 72, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M2.6 14.6c4.6 2.8 10 1.6 13-2.8l3.2-1a1.9 1.9 0 1 0-2.3-2.3l-1 2.6c-3.4 2.4-8 3.6-12.9 3.5z" />
      <path d="M8.6 14.2c-.8-3.6.4-7.3 3.2-9.8.3 3.2 1.4 6.2 3.2 8.7z" />
      <path d="M2.6 14.6.9 18.4l4.4-1.4z" />
    </svg>
  );
}
