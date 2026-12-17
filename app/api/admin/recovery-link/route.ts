import { adminClient, publicOrigin } from "@/lib/server/admin";
import { errorResponse, HttpError, requireAdmin } from "@/lib/server/auth";

// Crea un enlace para que un usuario ponga una contraseña nueva, SIN mandar
// correo. Sirve mientras Supabase no tenga un correo propio configurado (el
// correo de Supabase por defecto solo llega al equipo del proyecto). El admin
// copia el enlace y se lo manda a la persona por Telegram o WhatsApp.
// El enlace es personal y de un solo uso: no lo publiques.
export async function POST(req: Request) {
  try {
    await requireAdmin(req);
    const body = (await req.json().catch(() => ({}))) as { userId?: string };
    if (!body.userId) throw new HttpError(400, "Falta el usuario.");

    const db = adminClient();
    const { data: prof } = await db.from("profiles").select("email, role").eq("id", body.userId).maybeSingle();
    const p = prof as { email: string | null; role: string } | null;
    if (!p?.email) throw new HttpError(404, "Ese usuario no tiene correo.");
    if (p.role === "admin") throw new HttpError(403, "No se generan enlaces para cuentas de administrador.");

    const { data, error } = await db.auth.admin.generateLink({
      type: "recovery",
      email: p.email,
      options: { redirectTo: `${publicOrigin(req)}/restablecer` },
    });
    if (error || !data?.properties?.action_link) throw new HttpError(400, "No se pudo crear el enlace.");
    return Response.json({ link: data.properties.action_link, email: p.email });
  } catch (err) {
    return errorResponse(err);
  }
}
