import { Porumbel } from "./Semne";

/**
 * Pagina goală din contul omului („Nu ai licitat încă”, „Nicio cumpărătură”).
 *
 * Până acum erau un rând de scris mărunt, gri, agățat sub file — omul intra în
 * cont și credea că s-a stricat ceva. Aceeași casetă ca paginile publice fără
 * rezultate (Licitații, Preț fix, Crescători): siluetă de porumbel și textul
 * scris mare.
 */
export default function Gol({ text, testid }: { text: string; testid?: string }) {
  return (
    <div
      className="mt-8 rounded-3xl border border-line-blue bg-ivory-soft py-16 text-center"
      data-testid={testid}
    >
      <Porumbel className="mx-auto mb-4 text-wing-blue/35" />
      <p className="text-lg font-semibold text-ink">{text}</p>
    </div>
  );
}
