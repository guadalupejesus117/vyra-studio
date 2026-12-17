import { adminClient } from "@/lib/server/admin";
import { botRights, LINK_CODE_RE, tg } from "@/lib/server/telegram";

type Msg = { message_id: number; chat: { id: number; type: string; title?: string }; text?: string };

// Webhook del bot de Telegram.
// 1) Alguien entra al canal con la invitación de un solo uso de una suscripción:
//    guardamos su id de Telegram para poder sacarlo cuando venza.
// 2) La creadora publica su código VYRA-XXXXXX en su canal o grupo: vinculamos
//    ese chat con su página (solo si el bot es admin y puede invitar y sacar).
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
    channel_post?: Msg;
    message?: Msg;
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

  const post = update.channel_post ?? update.message;
  const m = post?.text?.match(LINK_CODE_RE);
  if (post && m && post.chat.type !== "private") {
    await linkChannel(post, `VYRA-${m[1].toUpperCase()}`).catch((e) => console.error("Vincular canal", e));
  }
  return Response.json({ ok: true });
}

async function linkChannel(post: Msg, code: string) {
  const db = adminClient();
  const { data } = await db.from("telegram_link_codes").select("creator_id, created_at").eq("code", code).maybeSingle();
  const row = data as { creator_id: string; created_at: string } | null;
  // Códigos de más de 1 día no sirven
  if (!row || Date.now() - new Date(row.created_at).getTime() > 86400000) return;
  const chatId = String(post.chat.id);
  const rights = await botRights(chatId);
  if (!rights.canInvite || !rights.canRemove) {
    await tg("sendMessage", {
      chat_id: chatId,
      text: "VYRA: hazme administrador con permiso para invitar y para expulsar miembros, y vuelve a publicar el código.",
    }).catch(() => undefined);
    return;
  }
  const { error } = await db.from("creators").update({ telegram_chat_id: chatId }).eq("id", row.creator_id);
  if (error) throw error;
  await db.from("telegram_link_codes").delete().eq("creator_id", row.creator_id);
  // Borramos el código del canal para que los miembros no lo vean
  await tg("deleteMessage", { chat_id: chatId, message_id: post.message_id }).catch(() => undefined);
}
