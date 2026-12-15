import { getAveria } from "@/lib/averias";

// GET /api/averias/P0300 → 200 con la avería | 404 si el código no existe.
export async function GET(_request: Request, ctx: RouteContext<"/api/averias/[codigo]">) {
  const { codigo } = await ctx.params; // en Next 16 params es una Promise
  const averia = await getAveria(codigo);
  if (!averia) {
    return Response.json({ error: `No conocemos el código ${codigo}.` }, { status: 404 });
  }
  return Response.json(averia);
}
