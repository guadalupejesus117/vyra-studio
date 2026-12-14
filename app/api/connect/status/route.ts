import { errorResponse, requireUser } from "@/lib/server/auth";
import { creatorForUser, refreshAccount } from "@/lib/server/connect";
import { stripeEnabled } from "@/lib/server/stripe";

// Consulta a Stripe si la cuenta de la creadora ya puede recibir pagos.
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    if (!stripeEnabled()) return Response.json({ enabled: false, connected: false, ready: false });
    const { creator, accountId } = await creatorForUser(user.id);
    if (!accountId) return Response.json({ enabled: true, connected: false, ready: false });
    const r = await refreshAccount(creator.id, accountId);
    return Response.json({ enabled: true, connected: true, ...r });
  } catch (err) {
    return errorResponse(err);
  }
}
