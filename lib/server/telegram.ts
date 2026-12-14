import "server-only";

// Bot de Telegram: crea invitaciones de UN solo uso y expulsa al vencer.
// Requiere TELEGRAM_BOT_TOKEN y que el bot sea ADMIN del canal/grupo del creador.

export function telegramEnabled() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

export async function tg<T = unknown>(method: string, body: Record<string, unknown>): Promise<T> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("Falta TELEGRAM_BOT_TOKEN.");
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
  if (!json.ok) throw new Error(`Telegram ${method}: ${json.description ?? res.status}`);
  return json.result as T;
}

export async function createSingleUseInvite(chatId: string, name: string) {
  const r = await tg<{ invite_link: string }>("createChatInviteLink", {
    chat_id: chatId,
    name: name.slice(0, 32),
    member_limit: 1,
    expire_date: Math.floor(Date.now() / 1000) + 7 * 86400,
  });
  return r.invite_link;
}

export async function revokeInvite(chatId: string, link: string) {
  await tg("revokeChatInviteLink", { chat_id: chatId, invite_link: link }).catch(() => undefined);
}

export async function removeMember(chatId: string, userId: string) {
  // ban + unban = lo saca del canal pero puede volver a entrar si renueva
  await tg("banChatMember", { chat_id: chatId, user_id: Number(userId) });
  await tg("unbanChatMember", { chat_id: chatId, user_id: Number(userId), only_if_banned: true });
}
