import type { Metadata } from "next";
import Link from "next/link";
import { Barlow, Barlow_Condensed, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

// Barlow no es una fuente variable: hay que pedir cada peso que se usa.
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow-condensed",
});
const shareTechMono = Share_Tech_Mono({ subsets: ["latin"], weight: "400", variable: "--font-share-tech-mono" });

export const metadata: Metadata = {
  title: { default: "Ralentí", template: "%s · Ralentí" },
  description: "Qué significa cada código de avería de tu coche, cuánta prisa corre y cuánto cuesta arreglarlo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${barlow.variable} ${barlowCondensed.variable} ${shareTechMono.variable}`}>
      <body className="flex min-h-dvh flex-col bg-papel font-sans text-tinta antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:rounded-boton focus:bg-ambar focus:px-4 focus:py-2 focus:font-semibold"
        >
          Saltar al contenido
        </a>

        <header className="border-b border-tinta/10">
          <div className="mx-auto flex max-w-pagina items-center justify-between gap-4 px-margen py-4">
            <Link href="/" className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight">
              <span className="grid size-8 place-items-center rounded-boton bg-ambar">
                <svg
                  className="size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 10v5M4 12.5h2M6 9h3l1-2h4l1 2h2l2 2h2v5h-2l-2 2H9l-3-3V9z" />
                </svg>
              </span>
              Ralentí
            </Link>
            <nav aria-label="Principal">
              <Link href="/averias" className="font-medium hover:text-carbono">
                Códigos de avería
              </Link>
            </nav>
          </div>
        </header>

        <main id="contenido" className="mx-auto w-full max-w-pagina flex-1 px-margen py-10">
          {children}
        </main>

        <footer className="border-t border-tinta/10">
          <p className="mx-auto max-w-pagina px-margen py-6 text-sm text-tinta-suave">
            Ralentí · Los costes son orientativos: pide siempre presupuesto a tu taller.
          </p>
        </footer>
      </body>
    </html>
  );
}
