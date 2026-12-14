import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SubscribeBox from "@/components/SubscribeBox";
import ThemeFrame from "@/components/ThemeFrame";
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

  return (
    <ThemeFrame theme={c.theme}>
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
            {Object.keys(c.links).length > 0 && (
              <div className="social-links">
                {c.links.instagram && <a href={`https://instagram.com/${c.links.instagram.replace(/^@/, "")}`} target="_blank" rel="noreferrer">Instagram</a>}
                {c.links.tiktok && <a href={`https://tiktok.com/@${c.links.tiktok.replace(/^@/, "")}`} target="_blank" rel="noreferrer">TikTok</a>}
                {c.links.x && <a href={`https://x.com/${c.links.x.replace(/^@/, "")}`} target="_blank" rel="noreferrer">X</a>}
              </div>
            )}
          </div>
        </div>

        {c.previewUrls.length > 0 && (
          <div className="gallery">
            {c.previewUrls.map((u, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={u} src={u} alt={`${c.displayName} muestra ${i + 1}`} />
            ))}
          </div>
        )}

        <SubscribeBox creatorId={c.id} username={c.username} plans={c.plans} />
      </main>
    </ThemeFrame>
  );
}
