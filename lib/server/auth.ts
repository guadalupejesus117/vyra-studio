import "server-only";
import { adminClient } from "./admin";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Valida el token de sesión que manda el navegador (Authorization: Bearer ...)
export async function requireUser(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!token) throw new HttpError(401, "No has iniciado sesión.");
  const { data, error } = await adminClient().auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "Sesión inválida. Vuelve a entrar.");
  return data.user;
}

export async function requireAdmin(req: Request) {
  const user = await requireUser(req);
  const { data } = await adminClient().from("profiles").select("role").eq("id", user.id).maybeSingle();
  if ((data as { role?: string } | null)?.role !== "admin") {
    throw new HttpError(403, "Solo un administrador puede hacer esto.");
  }
  return user;
}

export function errorResponse(err: unknown) {
  // Solo los errores pensados para el usuario (HttpError) muestran su texto.
  // Los internos (base de datos, procesador) se guardan en el registro del
  // servidor y el público solo ve un mensaje genérico.
  if (err instanceof HttpError) return Response.json({ error: err.message }, { status: err.status });
  console.error(err);
  return Response.json({ error: "Error inesperado. Intenta de nuevo en un momento." }, { status: 500 });
}
