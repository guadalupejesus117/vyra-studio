import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@/styles.css";
import Link from "next/link";
import AgeGate from "@/components/AgeGate";

export const metadata: Metadata = {
  title: "VYRA STUDIO — Your Vision. Our Production.",
  description:
    "VYRA STUDIO — agencia para creadoras de contenido: edición de video, manejo de redes, crecimiento y suscripciones con cobro en cualquier moneda.",
  icons: { icon: "/vyra-mark.svg" },
};

export const viewport: Viewport = {
  themeColor: "#100b1d",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <footer className="legal-bar">
          <span>© 2026 VYRA STUDIO · Agencia para creadoras</span>
          <Link href="/legal/terminos">Términos</Link>
          <Link href="/legal/privacidad">Privacidad</Link>
          <Link href="/legal/reembolsos">Reembolsos</Link>
          <Link href="/legal/contenido">Normas de la comunidad</Link>
          <Link href="/legal/creadoras">Acuerdo de creadoras</Link>
          <Link href="/creadoras">Vende con VYRA</Link>
        </footer>
        <AgeGate />
      </body>
    </html>
  );
}
