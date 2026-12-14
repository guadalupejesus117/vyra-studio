import { errorResponse, HttpError, requireUser } from "@/lib/server/auth";
import { creatorForUser } from "@/lib/server/connect";
import { stripe } from "@/lib/server/stripe";

// Abre el panel de Stripe de la creadora (sus depósitos y datos bancarios).
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const { accountId } = await creatorForUser(user.id);
    if (!accountId) throw new HttpError(400, "Aún no conectas tu cuenta de Stripe.");
    const l = await stripe<{ url: string }>("POST", `accounts/${accountId}/login_links`);
    return Response.json({ url: l.url });
  } catch (err) {
    return errorResponse(err);
  }
}
