import { getAverias } from "@/lib/averias";

// GET /api/averias → 200 con el catálogo completo.
// No lee nada de la petición, así que con Cache Components Next lo prerenderiza en el build (los datos son fijos).
export async function GET() {
  return Response.json(await getAverias());
}
