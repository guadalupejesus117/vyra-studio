import "server-only";

// Bot de Telegram: crea invitaciones de UN solo uso y expulsa al vencer.
// Requiere TELEGRAM_BOT_TOKEN y que el bot sea ADMIN del canal/grupo del creador.

export function telegramEnabled() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

export async function tg<T = unknown>(method: string, body: Record<string, unknown>): Promise<T> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("Falta TELEGRAM_BOT_TOKEN.");
  const res = await fetch(`${process.env.TELEGRAM_API_BASE || "https://api.telegram.org"}/bot${token}/${method}`, {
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

/** El bot (id numérico sale del token "123456:ABC…"). */
export function botId() {
  return Number((process.env.TELEGRAM_BOT_TOKEN ?? "").split(":")[0]) || 0;
}

let cachedUsername: string | null = null;
export async function botUsername() {
  if (cachedUsername) return cachedUsername;
  const me = await tg<{ username: string }>("getMe", {});
  cachedUsername = me.username;
  return cachedUsername;
}

type BotMember = {
  status: string;
  can_invite_users?: boolean;
  can_restrict_members?: boolean;
};

/** ¿El bot es admin del canal con permiso para invitar y sacar gente? */
export async function botRights(chatId: string) {
  const m = await tg<BotMember>("getChatMember", { chat_id: chatId, user_id: botId() });
  const admin = m.status === "administrator" || m.status === "creator";
  return {
    admin,
    canInvite: admin && m.can_invite_users !== false,
    canRemove: admin && m.can_restrict_members !== false,
  };
}

export async function chatTitle(chatId: string) {
  const c = await tg<{ title?: string }>("getChat", { chat_id: chatId });
  return c.title ?? null;
}

export const LINK_CODE_RE = /\bVYRA-([A-Z0-9]{6})\b/i;

export function newLinkCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "VYRA-" + Array.from(bytes, (b) => abc[b % abc.length]).join("");
}

/** Updates que el webhook necesita recibir (entradas al canal y el código de vinculación). */
export const ALLOWED_UPDATES = ["chat_member", "channel_post", "message"];
