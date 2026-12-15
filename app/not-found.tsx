import Link from "next/link";

// 404 global: cualquier URL que no exista en la app. Se pinta dentro del layout raíz.
export default function NotFound() {
  return (
    <section className="max-w-texto">
      <p className="font-lcd text-6xl text-ambar">404</p>
      <h1 className="mt-4 font-display text-4xl font-bold">Esta página no existe</h1>
      <p className="mt-3 text-tinta-suave">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
      <Link href="/" className="mt-6 inline-block rounded-boton bg-carbono px-4 py-2 font-semibold text-white hover:bg-carbono-hondo">
        Volver al inicio
      </Link>
    </section>
  );
}
