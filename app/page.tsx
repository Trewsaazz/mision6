import Link from "next/link";
import PrisaEtiqueta from "@/components/PrisaEtiqueta";
import { getAverias, prisas, type Prisa } from "@/lib/averias";

const explicacionPrisas: Record<Prisa, string> = {
  urgente: "Para en cuanto puedas: seguir conduciendo puede romper algo más caro.",
  pronto: "Puedes seguir usando el coche, pero pide cita en las próximas semanas.",
  espera: "No corre prisa. Míralo en la próxima revisión.",
};

// Server Component: todo el contenido sale de los datos en el servidor, sin JavaScript de cliente.
export default async function Inicio() {
  const averias = await getAverias();
  const urgentes = averias.filter((averia) => averia.prisa === "urgente").length;

  return (
    <div className="grid gap-14">
      <section className="grid items-center gap-10 md:grid-cols-[1fr_22rem]">
        <div>
          <h1 className="font-display text-5xl leading-[0.95] font-bold text-balance md:text-7xl">
            Ese testigo naranja, explicado en castellano.
          </h1>
          <p className="mt-5 max-w-texto text-lg text-tinta-suave">
            Busca el código que te ha dado el lector de Ralentí: qué significa, cuánta prisa corre y cuánto ha pagado
            de verdad la gente que ya pasó por el taller.
          </p>
          <Link
            href="/averias"
            className="mt-8 inline-block rounded-boton bg-carbono px-5 py-3 text-lg font-semibold text-white hover:bg-carbono-hondo"
          >
            Ver los {averias.length} códigos
          </Link>
        </div>

        <Link href="/averias/P0171" className="block rounded-aparato bg-pantalla p-6 shadow-lg" aria-label="Ejemplo: código P0171">
          <p className="text-sm text-white/60">Lectura de ejemplo</p>
          <p className="mt-2 font-lcd text-6xl tracking-wider text-fosforo">P0171</p>
          <p className="mt-3 font-display text-2xl font-semibold text-white">Mezcla demasiado pobre</p>
        </Link>
      </section>

      <section aria-labelledby="prisas-titulo">
        <h2 id="prisas-titulo" className="font-display text-3xl font-bold">
          Tres niveles de prisa
        </h2>
        <p className="mt-1 text-tinta-suave">
          De los {averias.length} códigos del catálogo, {urgentes} son urgentes.
        </p>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {(Object.keys(prisas) as Prisa[]).map((prisa) => (
            <li key={prisa} className="rounded-aparato border border-tinta/10 bg-white p-5">
              <PrisaEtiqueta prisa={prisa} />
              <p className="mt-3">{explicacionPrisas[prisa]}</p>
              <Link href={`/averias?prisa=${prisa}`} className="mt-3 inline-block text-sm font-semibold text-carbono underline underline-offset-4">
                Ver códigos
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
