"use client"; // Necesita estado (useState), efectos (useEffect) y eventos (onSubmit): solo existen en el navegador.

import { useEffect, useState } from "react";
import { compararConRango, type Resumen } from "@/lib/costes";

type Props = { codigo: string; costeMin: number; costeMax: number };

const textosComparacion = {
  "por-debajo": "por debajo del rango orientativo",
  dentro: "dentro del rango orientativo",
  "por-encima": "por encima del rango orientativo",
};

// Consume la API propia: GET al montar para leer el resumen y POST al enviar un coste nuevo.
export default function CostesReportados({ codigo, costeMin, costeMax }: Props) {
  const url = `/api/averias/${codigo}/costes`;
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [euros, setEuros] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let vigente = true; // si el usuario cambia de código antes de que llegue la respuesta, se descarta
    fetch(url)
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error();
        return respuesta.json();
      })
      .then((datos: Resumen) => vigente && setResumen(datos))
      .catch(() => vigente && setError("No se han podido cargar los costes."));
    return () => {
      vigente = false;
    };
  }, [url]);

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const respuesta = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ euros: Number(euros) }),
      });
      const datos = await respuesta.json();
      if (!respuesta.ok) {
        setError(datos.error ?? "No se ha podido guardar el coste.");
        return;
      }
      setResumen(datos);
      setEuros("");
    } catch {
      setError("Sin conexión: el coste no se ha guardado.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <aside className="h-fit rounded-aparato border border-tinta/10 bg-white p-5" aria-labelledby="costes-titulo">
      <h2 id="costes-titulo" className="font-display text-xl font-semibold">
        Lo que ha pagado la gente
      </h2>

      <div aria-live="polite" className="mt-3">
        {resumen === null && !error && <p className="text-tinta-suave">Cargando…</p>}
        {resumen && resumen.media === null && (
          <p className="text-tinta-suave">Nadie ha reportado este código todavía. ¿Has pasado ya por el taller?</p>
        )}
        {resumen && resumen.media !== null && (
          <p>
            <span className="font-display text-4xl font-bold">{resumen.media} €</span>
            <span className="block text-sm text-tinta-suave">
              de media en {resumen.reportes} {resumen.reportes === 1 ? "reporte" : "reportes"},{" "}
              {textosComparacion[compararConRango(resumen.media, costeMin, costeMax)]}.
            </span>
          </p>
        )}
      </div>

      <form onSubmit={enviar} className="mt-5">
        <label htmlFor="euros" className="text-sm font-medium">
          ¿Cuánto te costó a ti?
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="euros"
            type="number"
            min={0}
            max={10000}
            step={1}
            required
            inputMode="numeric"
            value={euros}
            onChange={(evento) => setEuros(evento.target.value)}
            className="w-full rounded-boton border border-tinta/20 px-3 py-2"
          />
          <button
            type="submit"
            disabled={enviando}
            className="rounded-boton bg-carbono px-4 py-2 font-semibold text-white hover:bg-carbono-hondo disabled:opacity-60"
          >
            {enviando ? "Enviando…" : "Enviar"}
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-urgente">
          {error}
        </p>
      )}
    </aside>
  );
}
