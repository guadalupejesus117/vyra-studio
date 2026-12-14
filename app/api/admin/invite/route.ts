import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { publicOrigin } from "@/lib/server/admin";

// Invita a un creador por correo. Solo un admin puede usarlo.
// Necesita la llave SECRETA de Supabase en el servidor (nunca en el navegador):
//   SUPABASE_SECRET_KEY (sb_secret_...) o SUPABASE_SERVICE_ROLE_KEY (legacy).
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) {
    return NextResponse.json(
      { error: "Falta configurar SUPABASE_SECRET_KEY en el servidor (ver DEPLOY.md)." },
      { status: 500 }
    );
  }

  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!token) return NextResponse.json({ error: "No has iniciado sesión." }, { status: 401 });

  const admin = createClient(url, secret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // ¿Quién llama y es admin?
  const { data: who, error: whoErr } = await admin.auth.getUser(token);
  if (whoErr || !who.user) {
    return NextResponse.json({ error: "Sesión inválida." }, { status: 401 });
  }
  const { data: prof } = await admin
    .from("profiles")
    .select("role")
    .eq("id", who.user.id)
    .maybeSingle();
  if ((prof as { role?: string } | null)?.role !== "admin") {
    return NextResponse.json({ error: "Solo un administrador puede invitar." }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as { email?: string };
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Correo no válido." }, { status: 400 });
  }

  const origin = publicOrigin(req);
  const { data: inv, error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${origin}/restablecer`,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // El perfil lo crea el disparador; lo marcamos como creador.
  if (inv.user) {
    await admin.from("profiles").update({ role: "creator" }).eq("id", inv.user.id);
  }
  return NextResponse.json({ ok: true });
}
