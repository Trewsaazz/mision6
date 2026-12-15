import { prisas, type Prisa } from "@/lib/averias";

// Clases escritas enteras: Tailwind lee el código como texto y no entiende `bg-${prisa}`.
const estilos: Record<Prisa, string> = {
  urgente: "bg-urgente",
  pronto: "bg-pronto",
  espera: "bg-espera",
};

// Server Component: solo pinta, no tiene estado ni eventos.
export default function PrisaEtiqueta({ prisa }: { prisa: Prisa }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${estilos[prisa]}`}>
      <span className="size-1.5 rounded-full bg-white" aria-hidden="true" />
      {prisas[prisa]}
    </span>
  );
}
