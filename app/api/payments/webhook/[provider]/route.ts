import { providerById } from "@/lib/server/payments";
import { handleEvent } from "@/lib/server/billing";

// Aviso del procesador (webhook). Verifica el origen y procesa cada evento.
export async function POST(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  const { provider: id } = await ctx.params;
  const provider = providerById(id);
  if (!provider) return Response.json({ error: "Procesador desconocido" }, { status: 404 });

  const raw = await req.text();
  let events;
  try {
    events = await provider.parseWebhook(req, raw);
  } catch (e) {
    console.warn(`Webhook ${id} rechazado:`, e instanceof Error ? e.message : e);
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const results = [];
    for (const ev of events) results.push(await handleEvent(provider.id, ev));
    return Response.json({ ok: true, results });
  } catch (e) {
    console.error(`Webhook ${id} falló:`, e);
    // 500 => el procesador reintenta más tarde
    return Response.json({ error: e instanceof Error ? e.message : "Error" }, { status: 500 });
  }
}
