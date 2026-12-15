// Catálogo de códigos de avería OBD. Los cuatro primeros son los del lector de la landing de la M5.

export type Prisa = "urgente" | "pronto" | "espera";

export type Averia = {
  codigo: string;
  titulo: string;
  explicacion: string;
  prisa: Prisa;
  costeMin: number; // euros, orientativo
  costeMax: number;
};

export const prisas: Record<Prisa, string> = {
  urgente: "Urgente",
  pronto: "En unas semanas",
  espera: "Puede esperar",
};

const averias: Averia[] = [
  {
    codigo: "P0171",
    titulo: "Mezcla demasiado pobre",
    explicacion:
      "Al motor le entra más aire del que espera. Lo más habitual es un manguito de vacío agrietado o el caudalímetro sucio.",
    prisa: "pronto",
    costeMin: 40,
    costeMax: 250,
  },
  {
    codigo: "P0300",
    titulo: "Fallos de encendido",
    explicacion:
      "Uno o varios cilindros no queman bien la mezcla. Suele ser una bujía o una bobina, y si sigues conduciendo puedes estropear el catalizador.",
    prisa: "urgente",
    costeMin: 60,
    costeMax: 400,
  },
  {
    codigo: "P0420",
    titulo: "El catalizador rinde poco",
    explicacion:
      "El catalizador ya no limpia los gases como debería. A veces es el propio catalizador y a veces la sonda lambda que lo vigila.",
    prisa: "pronto",
    costeMin: 150,
    costeMax: 900,
  },
  {
    codigo: "P0456",
    titulo: "Pequeña fuga de vapores",
    explicacion:
      "Se escapan vapores de gasolina del depósito. Muchas veces es solo el tapón mal cerrado: ciérralo bien y el aviso suele irse en unos días.",
    prisa: "espera",
    costeMin: 0,
    costeMax: 120,
  },
  {
    codigo: "P0101",
    titulo: "El caudalímetro mide raro",
    explicacion:
      "El sensor que mide el aire que entra da valores que no cuadran. A menudo basta con limpiarlo con un spray específico.",
    prisa: "pronto",
    costeMin: 20,
    costeMax: 300,
  },
  {
    codigo: "P0128",
    titulo: "El motor tarda en calentarse",
    explicacion:
      "El termostato se ha quedado abierto y el refrigerante no llega a su temperatura. El coche gasta más, pero no te va a dejar tirado.",
    prisa: "espera",
    costeMin: 50,
    costeMax: 200,
  },
  {
    codigo: "P0335",
    titulo: "Sensor del cigüeñal",
    explicacion:
      "La centralita no sabe en qué posición está el motor. Puede calarse en marcha o no arrancar, así que mejor no alejarse del taller.",
    prisa: "urgente",
    costeMin: 80,
    costeMax: 300,
  },
  {
    codigo: "P0401",
    titulo: "La EGR recircula poco",
    explicacion:
      "La válvula que devuelve parte de los gases al motor está atascada de carbonilla. Se nota en tirones y más humo.",
    prisa: "pronto",
    costeMin: 100,
    costeMax: 600,
  },
];

export function textoCoste(averia: Averia): string {
  return `De ${averia.costeMin} a ${averia.costeMax} €`;
}

// async aunque los datos sean locales: las páginas los consumen como una fuente de datos (await + loading.tsx).
export async function getAverias(): Promise<Averia[]> {
  return averias;
}

// Acepta "p0300" o " P0300 ": la URL la puede escribir el usuario a mano.
export async function getAveria(codigo: string): Promise<Averia | undefined> {
  const normalizado = codigo.trim().toUpperCase();
  return averias.find((averia) => averia.codigo === normalizado);
}
