# Ralentí · M6 Boss Final (Next.js)

La app de Ralentí, el lector OBD que presenté en la landing de la M5. Es un catálogo de **códigos de avería** del coche: qué significa cada uno, cuánta prisa corre y cuánto suele costar arreglarlo. Además, cada usuario puede **reportar lo que le cobraron en el taller**, y la ficha enseña la media real comparada con el rango orientativo.

Misión M6 «Boss Final: Next.js» de Desarrollo Web I (U-tad, 2026-27). Next.js 16 con App Router, Cache Components, TypeScript y Tailwind CSS v4, con el mismo sistema de diseño que la M5.

**Producción:** https://mision6-gamma.vercel.app

## Cómo arrancarlo

Hace falta Node.js 20.9 o superior (yo uso el 24).

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # tests con Vitest (una pasada)
npm run build      # build de producción
npm start          # sirve el build
```

## Qué hay en la app

| URL | Qué es | Cómo se genera |
|---|---|---|
| `/` | Portada con un ejemplo y los tres niveles de prisa | Estática (prerenderizada en el build) |
| `/averias` | Listado con filtro por prisa (`?prisa=urgente`) | Estática + la lista se transmite por streaming (lee `searchParams`) |
| `/averias/[codigo]` | Ficha de un código, p. ej. `/averias/P0300` | Los 8 códigos se prerenderizan con `generateStaticParams` |
| cualquier otra | 404 propio | `app/not-found.tsx` |

### API propia (Route Handlers)

| Método y ruta | Respuestas |
|---|---|
| `GET /api/averias` | `200` con el catálogo |
| `GET /api/averias/:codigo` | `200` con la avería · `404` si no existe |
| `GET /api/averias/:codigo/costes` | `200` con `{ reportes, media, minimo, maximo }` · `404` |
| `POST /api/averias/:codigo/costes` con `{ "euros": 180 }` | `201` con el resumen actualizado · `400` si el cuerpo no es JSON o los euros no son un número entre 0 y 10000 · `404` |
| cualquier otro método | `405` (lo devuelve Next solo) |

La consume el componente `CostesReportados` desde el navegador.

## Estructura

```
app/
  layout.tsx                  layout raíz: fuentes, cabecera, <main>, pie
  page.tsx                    portada
  not-found.tsx               404 global
  averias/
    layout.tsx                LAYOUT ANIDADO: lista de códigos en el lateral
    page.tsx                  listado + filtro (<Suspense> alrededor de la lista)
    error.tsx                 'use client' · error boundary del segmento
    [codigo]/
      page.tsx                RUTA DINÁMICA: await params → getAveria → notFound()
      not-found.tsx           "No conocemos ese código" (dentro del layout de /averias)
  api/averias/
    route.ts                  GET catálogo
    [codigo]/route.ts         GET una avería
    [codigo]/costes/route.ts  GET y POST de costes reportados
components/
  CostesReportados.tsx        'use client' · el único componente interactivo
  PrisaEtiqueta.tsx           etiqueta de prisa (Server Component)
lib/
  averias.ts                  datos del catálogo + getAverias / getAveria
  costes.ts                   lógica pura: validar, resumir, comparar con el rango
  almacenCostes.ts            almacén en memoria (solo lo importan los Route Handlers)
```

## Decisiones

- **Server Components por defecto.** Solo hay dos archivos con `'use client'`: `CostesReportados.tsx` (tiene estado, un efecto y un formulario) y `averias/error.tsx` (Next exige que los error boundaries sean de cliente). El resto llega como HTML desde el servidor; el filtro por prisa funciona con enlaces y `searchParams`, sin JavaScript en el navegador.
- **Las páginas leen los datos llamando a `lib/` directamente, no a la API.** Un Server Component ya se ejecuta en el servidor: hacer `fetch` a mi propia API sería un viaje de red de ida y vuelta al mismo servidor, y en el build no hay servidor al que llamar. La API existe para quien está fuera del servidor: el navegador.
- **`getAveria` normaliza el código** (`trim` + mayúsculas), así que `/averias/p0300` funciona. Los costes se guardan con el código normalizado, para que `p0300` y `P0300` sumen en el mismo sitio (hay un test que lo comprueba).
- **Validación en los dos lados, pero la que vale es la del servidor.** El `<input>` tiene `min`/`max` para avisar rápido al usuario, pero el Route Handler vuelve a validarlo todo, porque a la API se le puede llamar sin pasar por el formulario.
- **Cache Components (venía activado en la plantilla de Next 16).** Por eso el GET de costes llama a `await connection()`: sin eso Next podría prerenderizar la respuesta en el build y congelarla. Y por eso la lista de `/averias` va dentro de un `<Suspense>`: `searchParams` es dato de la petición y el build falla si se lee fuera.
- **Lógica separada de la interfaz.** `lib/costes.ts` son funciones puras (sin React ni Next) y por eso se testean en milisegundos y las usa tanto la API como el componente.

## Tests

`npm test` ejecuta 23 tests con Vitest y React Testing Library:

- `lib/costes.test.ts`: la validación con casos límite (0 € es válido, 10000 también, `"200"` como texto no, `Infinity` no, cuerpo `null` o array no), la media de una lista vacía es `null` y no `NaN`, y los extremos del rango cuentan como «dentro».
- `app/api/averias/[codigo]/costes/route.test.ts`: llama a `GET` y `POST` con un `Request` de verdad y comprueba 201, 400 y 404, que un 400 no guarda nada y que `p0420` y `P0420` acumulan en el mismo sitio.
- `components/CostesReportados.test.tsx`: con la API simulada, comprueba lo que ve el usuario. Pinta la media, al enviar hace POST con el número escrito y enseña el resumen nuevo, si la API rechaza muestra su mensaje sin borrar lo escrito, y si falla la carga lo dice en vez de quedarse en «Cargando…».

Para comprobar que los tests cazan bugs, metí dos a propósito y fallaron: cambiar `>` por `>=` en `compararConRango` y quitar el `toUpperCase()` de `getAveria`.

## Uso de IA

**Herramienta:** Claude Code (modelo Claude Opus 5.5) trabajando como agente: escribió el código, ejecutó los comandos, probó la app y hizo los commits.

**Cómo trabajamos:** le pedí primero un plan completo. Elegí el tema entre sus propuestas (rechacé la primera) y creé yo el proyecto con `create-next-app`. Hicimos los dos primeros bloques archivo a archivo, pidiéndole que me explicara el código (`lib/averias.ts`, el layout raíz). Después le pedí que terminara el resto y me preparara una guía en PDF de la arquitectura para estudiarla antes de la defensa.

**Prompts reales** (tal cual los escribí):

> «tenemos que hacer esto, como empezarias, que ideas tienes, que arquitectura seguimos y todo, full plan y luego vamos pason a paso» (con el enunciado pegado)

> «esto de averias.ps simplementre es una lista hardcoded de averias de coche en una lista json Averia[]?  Quierio entender el codifo y al final saber leerlo y saber escribir»

> «termina el proyecto entero, explicame con detalle la arquitectura en un pdf, piensa que me haran 5 preguntas de esto»

**Dónde se equivocó el agente y cómo se detectó:**

1. **Propuso un tema que no me convencía** (un «bestiario» de bosses del curso) y estuvo a punto de inventarse los nombres de mis misiones M1–M4. Lo cambié por Ralentí, la marca de mi M5; los 4 primeros códigos salen del `codigos.js` de esa misión.
2. **Lanzó `create-next-app` sobre la carpeta donde yo ya había creado el proyecto.** El propio comando se negó a sobrescribir nada.
3. **Creó `app/not-found.tsx` vacío y tumbó la app entera con un 500.** Se detectó pidiendo la portada con `curl` y leyendo el log del servidor (`The default export is not a React Component in "/not-found"`).
4. **El componente cliente importaba un archivo que también tenía el almacén del servidor.** Lo vio al repasar la frontera y separó el almacén en `lib/almacenCostes.ts`, que solo importan los Route Handlers.
5. **`notFound()` respondía 200 y no 404 en códigos desconocidos en local.** Se vio con `curl` contra `next start`. Es lo documentado: con streaming la respuesta ya ha empezado con 200; Next pinta la página 404 y añade `noindex`. Al desplegar lo volvimos a comprobar en Vercel y **allí sí devuelve 404** (cabecera `X-Nextjs-Prerender: 1`: Vercel genera la página entera y la cachea antes de responder). Está explicado en la Autopsia.
6. **El `npm install` de Vitest falló por un conflicto de versiones** (`@types/node@20` de la plantilla contra Vitest 5). En vez de forzar con `--legacy-peer-deps`, subió `@types/node` a la 24, que es mi versión de Node.
7. **Un test suyo estaba mal planteado.** Probaba que la API rechazara 99999 €, pero el `max` del `<input>` ya impedía enviarlo. El test falló, se entendió el porqué y se cambió el caso.

**Para que no se equivocara más:** el `AGENTS.md` de la plantilla avisa de que Next 16 no es el Next que conocen los modelos. Por eso el agente leyó la documentación que viene en `node_modules/next/dist/docs` **antes** de escribir cada tipo de archivo. Así evitó dos fallos típicos de código antiguo: en Next 16 `error.tsx` recibe `retry` (antes `reset`), y con Cache Components un `GET` que no lee la petición se prerenderiza y se congela (de ahí el `connection()`).

**Cómo se verificó lo generado:** `curl` contra cada endpoint con todos los códigos de estado (200, 201, 400, 404 y 405), `next build` limpio, `tsc` y ESLint sin errores, la app probada en el navegador (enviar un coste y ver la media actualizada), los 23 tests en verde y dos bugs metidos a propósito que los tests cazaron.

**Lo que hice yo:** crear el proyecto, elegir el tema y la idea de continuar la M5, decidir cuándo pasar de ir archivo a archivo a que lo terminara, y estudiar el código con sus explicaciones y la guía de arquitectura. El código lo escribió el agente.

## Autopsia

### 1. Las páginas leen `lib/` directamente en vez de hacer `fetch` a mi propia API

**Lo que hice:** los Server Components llaman a `getAverias()` / `getAveria()`, y la API solo la consume el navegador (`CostesReportados`).
**Alternativa descartada:** que las páginas hicieran `fetch("http://localhost:3000/api/averias")`. Así «se usaría la API en el servidor», pero haría falta una URL absoluta que cambia entre local y Vercel, durante el build no hay ningún servidor escuchando, y es una petición HTTP de un proceso a sí mismo. **Lo discutible:** la API y las páginas comparten la misma fuente (`lib/`) pero no el mismo camino, así que si cambiara el formato de la API las páginas no se enterarían.

### 2. Costes en memoria y cargados desde el cliente

**Lo que hice:** los costes viven en un `Map` en memoria del servidor (`lib/almacenCostes.ts`) y el componente cliente los pide al montarse.
**Alternativas descartadas:**
- **Una base de datos (Vercel KV o Postgres):** es lo correcto para producción, porque en memoria los datos se pierden al reiniciar y en Vercel cada instancia tiene su propio `Map`. La descarté por tiempo y por no añadir credenciales a una entrega. Está marcado con un comentario `shortcut:` justo donde habría que cambiarlo.
- **Leer los costes en el Server Component y pasarlos como props iniciales:** quitaría el «Cargando…», pero la ficha dejaría de ser estática (un dato que cambia en cada petición obliga a renderizarla en cada visita). Preferí que la ficha sea HTML prerenderizado y que solo la caja de costes sea viva.

**Y un efecto secundario de Cache Components que asumo:** con `next start` en local, una URL de un código inexistente muestra la página 404 correcta pero con estado HTTP 200 (y `noindex`), porque la respuesta empieza a transmitirse antes de que se ejecute `notFound()`. En Vercel, en cambio, responde 404 de verdad: la plataforma renderiza la página entera y la cachea antes de enviarla (lo comprobé con `curl -D -`). No he forzado el 404 en local (se podría quitando el streaming de esa ruta) porque la página que ve el usuario es la correcta en los dos casos, y la API devuelve siempre un 404 real.
