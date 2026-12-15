import { describe, expect, it } from "vitest";
import { compararConRango, resumir, validarCoste } from "./costes";

describe("validarCoste", () => {
  it.each([
    [0, 0], // apretar el tapón de la gasolina (P0456) puede salir gratis: 0 es válido
    [10000, 10000], // el límite superior está incluido
    [179.6, 180], // se redondea al euro
  ])("acepta %s € y guarda %s", (euros, guardado) => {
    expect(validarCoste({ euros })).toEqual({ ok: true, euros: guardado });
  });

  it.each([
    ["un texto con número", { euros: "200" }],
    ["null", { euros: null }],
    ["infinito", { euros: Infinity }],
    ["negativo", { euros: -1 }],
    ["por encima del máximo", { euros: 10001 }],
    ["sin el campo euros", { precio: 200 }],
    ["un cuerpo null", null],
    ["un array", [200]],
  ])("rechaza %s", (_caso, cuerpo) => {
    const resultado = validarCoste(cuerpo);
    expect(resultado.ok).toBe(false);
  });
});

describe("resumir", () => {
  it("sin reportes devuelve media null, no 0 ni NaN", () => {
    expect(resumir([])).toEqual({ reportes: 0, media: null, minimo: null, maximo: null });
  });

  it("calcula media redondeada, mínimo y máximo", () => {
    expect(resumir([100, 200, 201])).toEqual({ reportes: 3, media: 167, minimo: 100, maximo: 201 });
  });
});

describe("compararConRango", () => {
  it("los extremos del rango cuentan como dentro", () => {
    expect(compararConRango(60, 60, 400)).toBe("dentro");
    expect(compararConRango(400, 60, 400)).toBe("dentro");
  });

  it("un euro fuera ya es fuera", () => {
    expect(compararConRango(59, 60, 400)).toBe("por-debajo");
    expect(compararConRango(401, 60, 400)).toBe("por-encima");
  });
});
