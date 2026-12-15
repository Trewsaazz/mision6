import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PrisaEtiqueta from "@/components/PrisaEtiqueta";
import { getAverias, prisas, textoCoste, type Prisa } from "@/lib/averias";

export const metadata: Metadata = { title: "Códigos de avería" };

function esPrisa(valor: unknown): valor is Prisa {
  return typeof valor === "string" && valor in prisas;
}

// El título se prerenderiza en el build; solo la lista depende de ?prisa=, que es dato de la petición,
// así que Cache Components exige leerlo dentro de un <Suspense>.
export default function AveriasPage({ searchParams }: PageProps<"/averias">) {
  return (
    <section>
      <h1 className="font-display text-4xl font-bold md:text-5xl">Códigos de avería</h1>
      <p className="mt-2 max-w-texto text-tinta-suave">
        Lo que significa cada código que lee el aparato, cuánta prisa corre y lo que suele costar arreglarlo.
      </p>
      <Suspense fallback={<p className="mt-6 font-lcd text-tinta-suave">Leyendo la centralita…</p>}>
        <ListaFiltrada searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

// Filtro por prisa con enlaces y ?prisa=... leído en el servidor: funciona sin JavaScript en el navegador.
async function ListaFiltrada({ searchParams }: Pick<PageProps<"/averias">, "searchParams">) {
  const { prisa } = await searchParams;
  const filtro = esPrisa(prisa) ? prisa : null; // un ?prisa= inventado se ignora y se ve todo
  const averias = (await getAverias()).filter((averia) => !filtro || averia.prisa === filtro);

  return (
    <>
      <nav aria-label="Filtrar por prisa" className="mt-6 flex flex-wrap gap-2">
        <Filtro href="/averias" activo={!filtro}>
          Todas
        </Filtro>
        {(Object.keys(prisas) as Prisa[]).map((clave) => (
          <Filtro key={clave} href={`/averias?prisa=${clave}`} activo={filtro === clave}>
            {prisas[clave]}
          </Filtro>
        ))}
      </nav>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {averias.map((averia) => (
          <li key={averia.codigo}>
            <Link
              href={`/averias/${averia.codigo}`}
              className="block h-full rounded-aparato border border-tinta/10 bg-white p-5 transition hover:border-carbono hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-lcd text-2xl text-carbono">{averia.codigo}</span>
                <PrisaEtiqueta prisa={averia.prisa} />
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold">{averia.titulo}</h2>
              <p className="mt-1 text-sm text-tinta-suave">{textoCoste(averia)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Filtro({ href, activo, children }: { href: string; activo: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`rounded-full border px-3 py-1 text-sm font-medium ${
        activo ? "border-tinta bg-tinta text-papel" : "border-tinta/20 hover:border-tinta"
      }`}
    >
      {children}
    </Link>
  );
}
