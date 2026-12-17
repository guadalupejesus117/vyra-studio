import { adminClient } from "@/lib/server/admin";
import { errorResponse, HttpError, requireUser } from "@/lib/server/auth";
import { botRights, botUsername, chatTitle, newLinkCode, telegramEnabled } from "@/lib/server/telegram";

// Vincular el canal de la creadora con el bot.
// GET  -> estado: ¿hay canal vinculado? ¿el bot puede invitar y sacar gente?
// POST -> genera un código VYRA-XXXXXX que la creadora publica en su canal.

async function myCreator(req: Request) {
  const user = await requireUser(req);
  const { data } = await adminClient()
    .from("creators")
    .select("id, telegram_chat_id")
    .eq("profile_id", user.id)
    .maybeSingle();
  if (!data) throw new HttpError(404, "Primero crea tu página de creadora.");
  return data as { id: string; telegram_chat_id: string | null };
}

export async function GET(req: Request) {
  try {
    const c = await myCreator(req);
    if (!telegramEnabled()) return Response.json({ enabled: false, linked: false });
    const bot = await botUsername();
    if (!c.telegram_chat_id) return Response.json({ enabled: true, bot, linked: false });
    try {
      const [rights, title] = await Promise.all([botRights(c.telegram_chat_id), chatTitle(c.telegram_chat_id)]);
      return Response.json({ enabled: true, bot, linked: true, title, ...rights });
    } catch {
      // El bot ya no está en el canal (lo sacaron o se borró el canal)
      return Response.json({ enabled: true, bot, linked: true, title: null, admin: false, canInvite: false, canRemove: false });
    }
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const c = await myCreator(req);
    if (!telegramEnabled()) throw new HttpError(400, "El bot de VYRA todavía no está activo. Escríbenos y lo conectamos contigo.");
    const db = adminClient();
    let code = "";
    for (let i = 0; i < 5 && !code; i++) {
      const candidate = newLinkCode();
      const { error } = await db
        .from("telegram_link_codes")
        .upsert({ creator_id: c.id, code: candidate, created_at: new Date().toISOString() }, { onConflict: "creator_id" });
      if (!error) code = candidate;
      else if (error.code !== "23505") throw error;
    }
    if (!code) throw new HttpError(500, "No se pudo generar el código. Intenta de nuevo.");
    return Response.json({ code, bot: await botUsername() });
  } catch (err) {
    return errorResponse(err);
  }
}
