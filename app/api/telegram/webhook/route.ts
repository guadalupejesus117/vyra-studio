import { adminClient } from "@/lib/server/admin";

// Telegram avisa cuando alguien entra al canal. Si entró con la invitación de
// un solo uso de una suscripción, guardamos su id de Telegram para poder
// sacarlo cuando venza.
export async function POST(req: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const update = (await req.json().catch(() => ({}))) as {
    chat_member?: {
      from?: { id: number };
      invite_link?: { invite_link?: string };
      new_chat_member?: { status?: string; user?: { id: number } };
    };
  };
  const cm = update.chat_member;
  const link = cm?.invite_link?.invite_link;
  const userId = cm?.new_chat_member?.user?.id;
  if (cm && link && userId && cm.new_chat_member?.status === "member") {
    await adminClient()
      .from("access_grants")
      .update({ telegram_user_id: String(userId) })
      .eq("invite_link", link)
      .eq("status", "active");
  }
  return Response.json({ ok: true });
}
