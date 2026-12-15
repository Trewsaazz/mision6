import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CostesReportados from "@/components/CostesReportados";
import PrisaEtiqueta from "@/components/PrisaEtiqueta";
import { getAveria, getAverias, textoCoste } from "@/lib/averias";

// Los 8 códigos conocidos se prerenderizan en el build. Cualquier otro (p. ej. en minúsculas) se renderiza al pedirlo.
export async function generateStaticParams() {
  return (await getAverias()).map((averia) => ({ codigo: averia.codigo }));
}

export async function generateMetadata({ params }: PageProps<"/averias/[codigo]">): Promise<Metadata> {
  const averia = await getAveria((await params).codigo);
  return { title: averia ? `${averia.codigo} · ${averia.titulo}` : "Código desconocido" };
}

export default async function AveriaPage({ params }: PageProps<"/averias/[codigo]">) {
  const { codigo } = await params; // en Next 16 params es una Promise
  const averia = await getAveria(codigo);
  if (!averia) notFound(); // corta el render y pinta [codigo]/not-found.tsx con estado 404

  return (
    <article className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div>
        {/* La "pantalla" del lector de la M5 */}
        <div className="rounded-aparato bg-pantalla p-6 shadow-lg">
          <p className="font-lcd text-6xl tracking-wider text-fosforo md:text-7xl">{averia.codigo}</p>
          <h1 className="mt-4 font-display text-3xl font-semibold text-white">{averia.titulo}</h1>
        </div>

        <p className="mt-6 max-w-texto text-lg">{averia.explicacion}</p>

        <dl className="mt-6 grid max-w-texto grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-tinta-suave">Prisa</dt>
            <dd className="mt-1">
              <PrisaEtiqueta prisa={averia.prisa} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-tinta-suave">Coste orientativo</dt>
            <dd className="mt-1 font-semibold">{textoCoste(averia)}</dd>
          </div>
        </dl>
      </div>

      {/* Lo único interactivo de la página: lo de arriba llega ya pintado del servidor. */}
      <CostesReportados codigo={averia.codigo} costeMin={averia.costeMin} costeMax={averia.costeMax} />
    </article>
  );
}
