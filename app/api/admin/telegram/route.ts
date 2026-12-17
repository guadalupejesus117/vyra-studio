import { publicOrigin } from "@/lib/server/admin";
import { errorResponse, HttpError, requireAdmin } from "@/lib/server/auth";
import { ALLOWED_UPDATES, tg } from "@/lib/server/telegram";

// Conecta el bot: registra el webhook de Telegram con nuestra URL.
export async function POST(req: Request) {
  try {
    await requireAdmin(req);
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (!process.env.TELEGRAM_BOT_TOKEN || !secret) {
      throw new HttpError(400, "Faltan TELEGRAM_BOT_TOKEN y TELEGRAM_WEBHOOK_SECRET en el servidor.");
    }
    const me = await tg<{ username: string }>("getMe", {});
    await tg("setWebhook", {
      url: `${publicOrigin(req)}/api/telegram/webhook`,
      secret_token: secret,
      allowed_updates: ALLOWED_UPDATES,
    });
    return Response.json({ ok: true, bot: me.username });
  } catch (err) {
    return errorResponse(err);
  }
}
