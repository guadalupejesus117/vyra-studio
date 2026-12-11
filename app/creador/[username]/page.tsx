import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SubscribeBox from "@/components/SubscribeBox";
import { getCreator } from "@/lib/data";

export const dynamic = "force-dynamic";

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
          <div className="profile-av">
            {c.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.avatarUrl} alt={c.displayName} />
            ) : (
              c.avatarChar
            )}
          </div>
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

        <SubscribeBox
          creatorId={c.id}
          username={c.username}
          planId={plan?.id ?? null}
          planName={plan?.name ?? "Suscripción mensual"}
          priceUsd={plan?.priceUsd ?? 5}
          intervalDays={plan?.intervalDays ?? 30}
          telegramChannel={c.telegramChannel}
        />
      </main>
    </>
  );
}
