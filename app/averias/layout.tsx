import Link from "next/link";
import { getAverias } from "@/lib/averias";

// Layout anidado: envuelve /averias y /averias/[codigo]. La lista lateral no se vuelve a renderizar al cambiar de código.
export default async function AveriasLayout({ children }: LayoutProps<"/averias">) {
  const averias = await getAverias();

  return (
    <div className="grid gap-10 md:grid-cols-[14rem_1fr]">
      <aside>
        <h2 className="font-display text-sm font-semibold tracking-wide text-tinta-suave">Códigos</h2>
        <nav aria-label="Códigos de avería">
          <ul className="mt-3 grid grid-cols-2 gap-1 md:grid-cols-1">
            {averias.map((averia) => (
              <li key={averia.codigo}>
                <Link
                  href={`/averias/${averia.codigo}`}
                  className="flex items-baseline gap-2 rounded-boton px-2 py-1.5 hover:bg-papel-hondo"
                >
                  <span className="font-lcd text-carbono">{averia.codigo}</span>
                  <span className="hidden truncate text-sm text-tinta-suave md:inline">{averia.titulo}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}
