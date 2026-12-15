"use client"; // Obligatorio: un error boundary de React solo existe en el cliente y el botón necesita onClick.

import { useEffect } from "react";

// Atrapa cualquier error inesperado al renderizar /averias o un código (p. ej. si falla la fuente de datos).
// En Next 16 la prop para reintentar se llama retry (antes reset).
export default function ErrorAverias({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="max-w-texto rounded-aparato border border-urgente/30 bg-white p-6">
      <h2 className="font-display text-2xl font-bold text-urgente">No hemos podido leer los códigos</h2>
      <p className="mt-2 text-tinta-suave">Algo ha fallado al cargar esta página. Prueba otra vez en unos segundos.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-4 rounded-boton bg-carbono px-4 py-2 font-semibold text-white hover:bg-carbono-hondo"
      >
        Reintentar
      </button>
    </div>
  );
}
