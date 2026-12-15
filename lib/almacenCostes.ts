// Solo lo importan los Route Handlers: así el almacén nunca acaba en el bundle del navegador.

// shortcut: almacén en memoria del servidor; se vacía al reiniciar y en Vercel cada instancia tiene el suyo.
// Para que persista habría que cambiar estas dos funciones por una base de datos (Vercel KV, Postgres...).
const almacen = new Map<string, number[]>();

export function getCostes(codigo: string): number[] {
  return almacen.get(codigo) ?? [];
}

export function addCoste(codigo: string, euros: number): void {
  almacen.set(codigo, [...getCostes(codigo), euros]);
}
