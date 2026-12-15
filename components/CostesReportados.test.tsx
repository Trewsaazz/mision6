// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import CostesReportados from "./CostesReportados";

// Simula la API: cada llamada a fetch devuelve la siguiente respuesta de la lista.
function simularApi(...respuestas: { ok: boolean; cuerpo: unknown }[]) {
  const fetchFalso = vi.fn();
  for (const { ok, cuerpo } of respuestas) {
    fetchFalso.mockResolvedValueOnce({ ok, json: async () => cuerpo });
  }
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

const sinReportes = { reportes: 0, media: null, minimo: null, maximo: null };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("<CostesReportados />", () => {
  it("muestra la media que devuelve la API y la compara con el rango", async () => {
    simularApi({ ok: true, cuerpo: { reportes: 2, media: 210, minimo: 180, maximo: 240 } });
    render(<CostesReportados codigo="P0300" costeMin={60} costeMax={400} />);

    expect(await screen.findByText("210 €")).toBeInTheDocument();
    expect(screen.getByText(/2 reportes, dentro del rango orientativo/)).toBeInTheDocument();
  });

  it("al enviar un coste, hace POST con ese número y pinta el resumen nuevo", async () => {
    const fetchFalso = simularApi(
      { ok: true, cuerpo: sinReportes },
      { ok: true, cuerpo: { reportes: 1, media: 450, minimo: 450, maximo: 450 } },
    );
    render(<CostesReportados codigo="P0300" costeMin={60} costeMax={400} />);
    await screen.findByText(/Nadie ha reportado/);

    await userEvent.type(screen.getByLabelText("¿Cuánto te costó a ti?"), "450");
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));

    expect(fetchFalso).toHaveBeenLastCalledWith("/api/averias/P0300/costes", expect.objectContaining({ method: "POST", body: '{"euros":450}' }));
    expect(await screen.findByText("450 €")).toBeInTheDocument();
    expect(screen.getByText(/1 reporte, por encima del rango orientativo/)).toBeInTheDocument();
    expect(screen.getByLabelText("¿Cuánto te costó a ti?")).toHaveValue(null); // el campo se vacía
  });

  // Con 99999 ni siquiera llega a enviarse: el max={10000} del <input> lo frena antes (lo descubrió este test).
  // Aquí el valor es válido en el formulario, pero la API lo rechaza (p. ej. el código ya no existe).
  it("si la API rechaza el coste, enseña su mensaje y no borra lo escrito", async () => {
    simularApi({ ok: true, cuerpo: sinReportes }, { ok: false, cuerpo: { error: "Ese código de avería no existe." } });
    render(<CostesReportados codigo="P0300" costeMin={60} costeMax={400} />);
    await screen.findByText(/Nadie ha reportado/);

    await userEvent.type(screen.getByLabelText("¿Cuánto te costó a ti?"), "120");
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Ese código de avería no existe.");
    expect(screen.getByLabelText("¿Cuánto te costó a ti?")).toHaveValue(120);
  });

  it("si falla la carga inicial, lo dice en vez de quedarse en «Cargando…»", async () => {
    simularApi({ ok: false, cuerpo: {} });
    render(<CostesReportados codigo="P0300" costeMin={60} costeMax={400} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("No se han podido cargar los costes.");
    expect(screen.queryByText("Cargando…")).not.toBeInTheDocument();
  });
});
