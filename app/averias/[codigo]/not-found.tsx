import Link from "next/link";

// Se muestra cuando la página de un código llama a notFound(): queda dentro del layout de /averias, con la lista al lado.
export default function CodigoDesconocido() {
  return (
    <section className="max-w-texto">
      <p className="font-lcd text-5xl text-ambar">P????</p>
      <h1 className="mt-4 font-display text-3xl font-bold">No conocemos ese código</h1>
      <p className="mt-2 text-tinta-suave">
        Revisa que esté bien copiado del aparato (una letra y cuatro cifras) o elige uno de la lista.
      </p>
      <Link href="/averias" className="mt-6 inline-block font-semibold text-carbono underline underline-offset-4">
        Ver todos los códigos
      </Link>
    </section>
  );
}
