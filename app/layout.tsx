import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@/styles.css";
import "./vyra-pro.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Enlazo Studio — Vende el acceso a tu Telegram privado",
  description:
    "Enlazo Studio — vende el acceso a tu Telegram privado con bots que meten a quien paga y sacan a quien no renueva. Además: administración de Telegram y edición de video.",
  icons: { icon: "/enlazo-mark.svg", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0b0a0e",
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
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,300;125,800&family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <footer className="legal-bar">
          <span>© 2026 Enlazo Studio · Venta de acceso a Telegram y servicios para creadores</span>
          <Link href="/legal/terminos">Términos</Link>
          <Link href="/legal/privacidad">Privacidad</Link>
          <Link href="/legal/reembolsos">Reembolsos</Link>
          <Link href="/legal/contenido">Normas de la comunidad</Link>
          <Link href="/legal/creadoras">Acuerdo de creadoras</Link>
          <Link href="/creadoras">Vende tu Telegram</Link><Link href="/servicios">Servicios</Link>
        </footer>
      </body>
    </html>
  );
}
