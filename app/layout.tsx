import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@/styles.css";

export const metadata: Metadata = {
  title: "VYRA STUDIO — Your Vision. Our Production.",
  description:
    "VYRA STUDIO — plataforma de suscripciones para creadores: perfiles, pagos en tu moneda y acceso privado.",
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
      <body>{children}</body>
    </html>
  );
}
