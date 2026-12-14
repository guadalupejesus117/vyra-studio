// Tipos de cambio para MOSTRAR el precio en moneda local (el cobro real lo
// convierte el procesador). Se guarda en caché 12 horas.
// La ruta es dinámica; la respuesta del proveedor sí se guarda 12 h. Así un fallo
// momentáneo no queda guardado.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 43200 } });
    const json = (await res.json()) as { result?: string; rates?: Record<string, number> };
    if (json.result !== "success" || !json.rates) throw new Error("fx");
    return Response.json({ rates: json.rates }, { headers: { "Cache-Control": "public, s-maxage=43200, stale-while-revalidate=86400" } });
  } catch {
    return Response.json({ rates: null });
  }
}
