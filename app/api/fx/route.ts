// Tipos de cambio para MOSTRAR el precio en moneda local (el cobro real lo
// convierte el procesador). Se guarda en caché 12 horas.
export const revalidate = 43200;

export async function GET() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 43200 } });
    const json = (await res.json()) as { result?: string; rates?: Record<string, number> };
    if (json.result !== "success" || !json.rates) throw new Error("fx");
    return Response.json({ rates: json.rates });
  } catch {
    return Response.json({ rates: null });
  }
}
