/** @type {import('next').NextConfig} */

// Cabeceras de seguridad para todas las páginas.
// - CSP: solo carga código de este sitio; conecta solo con Supabase.
// - frame-ancestors 'none': nadie puede meter el sitio dentro de otra página
//   (evita engaños tipo "clickjacking").
// - Referrer-Policy: no le cuenta a otros sitios qué página exacta visitaste.
const isDev = process.env.NODE_ENV !== "production";
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const supabaseWs = supabaseUrl.replace(/^https:/, "wss:");

const csp = [
  "default-src 'self'",
  // Next.js necesita scripts en línea para arrancar la página.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  // Fotos: las del sitio, las que suben las creadoras (Supabase) y bancos de imágenes.
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  `connect-src 'self'${supabaseUrl ? ` ${supabaseUrl} ${supabaseWs}` : " https://*.supabase.co wss://*.supabase.co"}`,
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

// Paneles privados y pagos: que no aparezcan en Google ni se guarden en caché compartida.
const privateHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "private, no-store" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: privateHeaders },
      { source: "/admin", headers: privateHeaders },
      { source: "/panel/:path*", headers: privateHeaders },
      { source: "/panel", headers: privateHeaders },
      { source: "/pago/:path*", headers: privateHeaders },
      { source: "/pago-prueba/:path*", headers: privateHeaders },
      { source: "/restablecer", headers: privateHeaders },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
