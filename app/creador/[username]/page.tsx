import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { getCreator } from "@/lib/data";

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const c = await getCreator(username);
  if (!c) notFound();
  const plan = c.plans[0];

  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <Link href="/explorar" className="back-link">
          ← Volver a explorar
        </Link>
        <div className="profile-hero">
          <div className="profile-av">{c.avatarChar}</div>
          <div>
            <h2 className="profile-name">
              {c.displayName} {c.isVerified && <i className="cc-check">✓</i>}
            </h2>
            <div className="profile-cat">
              {c.category} · {c.subscribers.toLocaleString()} suscriptores
            </div>
            <p className="profile-bio">{c.bio}</p>
          </div>
        </div>

        <div className="plan-card">
          <div>
            <div className="plan-name">{plan?.name ?? "Suscripción mensual"}</div>
            <div className="plan-sub">
              Acceso privado · se renueva cada {plan?.intervalDays ?? 30} días
            </div>
          </div>
          <div className="plan-right">
            <div className="plan-price">
              ${plan?.priceUsd ?? 5}
              <small>/mes</small>
            </div>
            <Link href="/login" className="button button-primary">
              Suscribirse <span>↗</span>
            </Link>
          </div>
        </div>

        <div className="profile-note">
          El pago seguro (moneda local) y la entrega por Telegram se activan en las
          Fases 4–5.
        </div>
      </main>
    </>
  );
}
