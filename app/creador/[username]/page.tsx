import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SubscribeBox from "@/components/SubscribeBox";
import ThemeFrame from "@/components/ThemeFrame";
import CreatorProfile from "@/components/CreatorProfile";
import AgeGate from "@/components/AgeGate";
import { getCreator } from "@/lib/data";
import { paymentOptions } from "@/lib/server/payments";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const c = await getCreator(username);
  if (!c) return { title: "Enlazo Studio" };
  return {
    title: `${c.displayName} (@${c.username}) — Enlazo`,
    description: c.bio || `Suscríbete a ${c.displayName} en Enlazo.`,
    robots: c.contentType === "adult" ? { index: false } : undefined,
    openGraph: { images: c.avatarUrl ? [c.avatarUrl] : [] },
  };
}

export default async function CreatorPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const c = await getCreator(username);
  if (!c) notFound();
  const fromPrice = c.plans.length ? Math.min(...c.plans.map((p) => p.priceUsd)) : null;
  const adult = c.contentType === "adult";
  const options = paymentOptions(c.contentType);

  return (
    <ThemeFrame theme={c.theme}>
      <SiteHeader />
      <main className="cp-wrap">
        <CreatorProfile
          c={{ ...c, fromPrice }}
          plans={<SubscribeBox creatorId={c.id} username={c.username} plans={c.plans} adult={adult} options={options} />}
        />
      </main>
      {adult && <AgeGate />}
    </ThemeFrame>
  );
}
