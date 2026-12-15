import { connection } from "next/server";
import { getAveria } from "@/lib/averias";
import { addCoste, getCostes } from "@/lib/almacenCostes";
import { resumir, validarCoste } from "@/lib/costes";

type Contexto = RouteContext<"/api/averias/[codigo]/costes">;

// GET /api/averias/P0300/costes → 200 con el resumen de costes reportados | 404
export async function GET(_request: Request, ctx: Contexto) {
  // Sin esto, Cache Components podría congelar la respuesta en el build y no se verían los costes nuevos.
  await connection();
  const averia = await getAveria((await ctx.params).codigo);
  if (!averia) return codigoDesconocido();
  return Response.json(resumir(getCostes(averia.codigo)));
}

// POST /api/averias/P0300/costes { "euros": 180 } → 201 con el resumen actualizado | 400 | 404
export async function POST(request: Request, ctx: Contexto) {
  const averia = await getAveria((await ctx.params).codigo);
  if (!averia) return codigoDesconocido();

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo tiene que ser JSON." }, { status: 400 });
  }

  const validacion = validarCoste(cuerpo);
  if (!validacion.ok) return Response.json({ error: validacion.error }, { status: 400 });

  addCoste(averia.codigo, validacion.euros);
  return Response.json(resumir(getCostes(averia.codigo)), { status: 201 });
}

function codigoDesconocido() {
  return Response.json({ error: "Ese código de avería no existe." }, { status: 404 });
}
