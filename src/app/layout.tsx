import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getConfig, SITE } from "@/lib/dados";
import "./base.css";

// Fonte servida pelo próprio site: nenhum dado do visitante vai para servidores de fontes.
const montserrat = localFont({
  src: [
    { path: "../fonts/montserrat-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/montserrat-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--fonte", display: "swap", fallback: ["Avenir Next", "Segoe UI", "Arial", "sans-serif"],
});

export const dynamic = "force-dynamic";
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a0a0a" };

export async function generateMetadata(): Promise<Metadata> {
  const { aparencia: a } = await getConfig();
  const titulo = a.tituloBusca || "Jota Auto";
  return {
    metadataBase: new URL(SITE),
    title: { default: titulo, template: "%s | Jota Auto" },
    description: a.descricaoBusca,
    openGraph: { type: "website", locale: "pt_BR", siteName: "Jota Auto", title: titulo, description: a.descricaoBusca, ...(a.capa && { images: [`/midia/${a.capa}`] }) },
  };
}

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={montserrat.variable}>
      <body>{children}</body>
    </html>
  );
}
