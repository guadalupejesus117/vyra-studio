import type { MetadataRoute } from "next";

// Los buscadores no deben listar paneles privados, pagos ni la API.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/panel", "/api/", "/pago", "/pago-prueba", "/restablecer"] }],
  };
}
