import { describe, expect, it, vi } from "vitest";

// connection() solo funciona dentro de una petición real de Next; en el test no hay ninguna.
vi.mock("next/server", () => ({ connection: async () => {} }));

const { GET, POST } = await import("./route");

const contexto = (codigo: string) => ({ params: Promise.resolve({ codigo }) });

function post(cuerpo: string) {
  return new Request("http://localhost/api", { method: "POST", body: cuerpo });
}

describe("API /api/averias/[codigo]/costes", () => {
  it("404 si el código no existe, también al hacer POST", async () => {
    expect((await GET(new Request("http://localhost/api"), contexto("X9999"))).status).toBe(404);
    expect((await POST(post('{"euros":100}'), contexto("X9999"))).status).toBe(404);
  });

  it("400 si el cuerpo no es JSON", async () => {
    const respuesta = await POST(post("cien euros"), contexto("P0300"));
    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toEqual({ error: "El cuerpo tiene que ser JSON." });
  });

  it("400 si los euros no son válidos, y no se guarda nada", async () => {
    const respuesta = await POST(post('{"euros":"200"}'), contexto("P0101"));
    expect(respuesta.status).toBe(400);

    const resumen = await (await GET(new Request("http://localhost/api"), contexto("P0101"))).json();
    expect(resumen.reportes).toBe(0);
  });

  it("201 al reportar, y el código en minúsculas suma en el mismo sitio que en mayúsculas", async () => {
    const primera = await POST(post('{"euros":100}'), contexto("p0420"));
    expect(primera.status).toBe(201);
    await POST(post('{"euros":300}'), contexto("P0420"));

    const respuesta = await GET(new Request("http://localhost/api"), contexto("P0420"));
    expect(respuesta.status).toBe(200);
    expect(await respuesta.json()).toEqual({ reportes: 2, media: 200, minimo: 100, maximo: 300 });
  });
});
