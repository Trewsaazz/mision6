// Costes reales que reportan los usuarios después de pasar por el taller.
// Lógica pura (validar, resumir, comparar) separada del almacén para poder testearla sin servidor.

export const COSTE_MAXIMO = 10000; // euros: por encima casi seguro que es un error al teclear

export type Resumen = {
  reportes: number;
  media: number | null; // null si nadie ha reportado todavía
  minimo: number | null;
  maximo: number | null;
};

export type Comparacion = "por-debajo" | "dentro" | "por-encima";

type Validacion = { ok: true; euros: number } | { ok: false; error: string };

// El cuerpo llega de fuera (JSON del cliente): no nos fiamos de nada.
export function validarCoste(cuerpo: unknown): Validacion {
  if (typeof cuerpo !== "object" || cuerpo === null || !("euros" in cuerpo)) {
    return { ok: false, error: "Falta el campo «euros»." };
  }
  const { euros } = cuerpo;
  if (typeof euros !== "number" || !Number.isFinite(euros)) {
    return { ok: false, error: "«euros» tiene que ser un número." };
  }
  if (euros < 0 || euros > COSTE_MAXIMO) {
    return { ok: false, error: `«euros» tiene que estar entre 0 y ${COSTE_MAXIMO}.` };
  }
  return { ok: true, euros: Math.round(euros) };
}

export function resumir(costes: number[]): Resumen {
  if (costes.length === 0) return { reportes: 0, media: null, minimo: null, maximo: null };
  const suma = costes.reduce((total, coste) => total + coste, 0);
  return {
    reportes: costes.length,
    media: Math.round(suma / costes.length),
    minimo: Math.min(...costes),
    maximo: Math.max(...costes),
  };
}

// Los extremos del rango cuentan como "dentro".
export function compararConRango(media: number, costeMin: number, costeMax: number): Comparacion {
  if (media < costeMin) return "por-debajo";
  if (media > costeMax) return "por-encima";
  return "dentro";
}

// shortcut: almacén en memoria del servidor; se vacía al reiniciar y en Vercel cada instancia tiene el suyo.
// Para que persista habría que cambiar estas dos funciones por una base de datos (Vercel KV, Postgres...).
const almacen = new Map<string, number[]>();

export function getCostes(codigo: string): number[] {
  return almacen.get(codigo) ?? [];
}

export function addCoste(codigo: string, euros: number): void {
  almacen.set(codigo, [...getCostes(codigo), euros]);
}
