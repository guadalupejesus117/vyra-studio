import type { ReactNode } from "react";
import Icon from "@/components/Icon";
import { isVideo, resolveTheme, type ThemeConfig } from "@/lib/themes";
import StickyCta from "@/components/StickyCta";
import LoopVideo from "@/components/LoopVideo";

// Maquetación de la página pública de una creadora. La usan la página real
// (/creador/usuario) y la vista previa del editor, para que se vean idénticas.

export type ProfileData = {
  displayName: string;
  username: string;
  category: string;
  bio: string;
  avatarUrl: string | null;
  avatarChar: string;
  isVerified: boolean;
  subscribers: number;
  links: Record<string, string>;
  previewUrls: string[];
  theme: ThemeConfig | null;
  fromPrice?: number | null;
};

function handle(v: string) {
  return v.replace(/^@/, "").replace(/^https?:\/\/[^/]+\//, "");
}

export default function CreatorProfile({ c, plans, preview = false }: { c: ProfileData; plans: ReactNode; preview?: boolean }) {
  const { coverUrl, stickers } = resolveTheme(c.theme);
  const socials = [
    c.links.instagram && { k: "instagram", label: "Instagram", href: `https://instagram.com/${handle(c.links.instagram)}` },
    c.links.tiktok && { k: "tiktok", label: "TikTok", href: `https://tiktok.com/@${handle(c.links.tiktok)}` },
    c.links.x && { k: "x", label: "X", href: `https://x.com/${handle(c.links.x)}` },
    c.links.telegram && { k: "telegram", label: "Telegram", href: `https://t.me/${handle(c.links.telegram)}` },
  ].filter(Boolean) as { k: string; label: string; href: string }[];

  return (
    <div className={`cp${preview ? " cp-preview" : ""}`}>
      <div className="cp-hero">
        {isVideo(coverUrl) ? (
          <div className="cp-cover">
            <LoopVideo className="cp-cover-vid" src={coverUrl} label={`Portada de ${c.displayName}`} />
          </div>
        ) : (
          <div className="cp-cover" style={{ backgroundImage: `url("${coverUrl}")` }} />
        )}
        {stickers.slice(0, 3).map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} className={`cp-sticker cp-sticker-${i}`} src={s} alt="" aria-hidden="true" />
        ))}
      </div>

      <div className="cp-body">
        <header className="cp-head">
          <div className="cp-avatar-ring">
            <div className="cp-avatar">
              {c.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.avatarUrl} alt={c.displayName} />
              ) : (
                <span>{c.avatarChar}</span>
              )}
            </div>
          </div>
          <div className="cp-id">
            <h1 className="cp-name">
              {c.displayName}
              {c.isVerified && (
                <span className="cp-verified" title="Perfil verificado por Enlazo">
                  <Icon name="check" size={12} />
                </span>
              )}
            </h1>
            <div className="cp-meta">
              <span>@{c.username}</span>
              {c.category && <span>{c.category}</span>}
              {c.subscribers > 0 && <span>{c.subscribers.toLocaleString("es-MX")} suscriptores</span>}
            </div>
          </div>
          {socials.length > 0 && (
            <div className="cp-socials">
              {socials.map((s) => (
                <a key={s.k} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>
                  <Icon name={s.k} size={17} />
                </a>
              ))}
            </div>
          )}
        </header>

        <div className="cp-grid">
          <section className="cp-main">
            {c.bio && (
              <div className="cp-card">
                <h2 className="cp-h">Sobre mí</h2>
                <p className="cp-bio">{c.bio}</p>
              </div>
            )}
            {c.previewUrls.length > 0 && (
              <div className="cp-card">
                <h2 className="cp-h">Fotos</h2>
                <div className="cp-gallery">
                  {c.previewUrls.map((u, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={u} src={u} alt={`${c.displayName}, muestra ${i + 1}`} loading="lazy" />
                  ))}
                </div>
              </div>
            )}
          </section>
          <aside className="cp-side" id="planes">
            <div className="cp-card cp-plans">
              <div className="cp-plans-badge">Acceso inmediato</div>
              <h2 className="cp-h cp-h-tg">
                <Icon name="telegram" size={16} /> Entra a mi Telegram privado
              </h2>
              <p className="cp-sub">Pagas en tu moneda y recibes al instante tu invitación personal. Cancelas cuando quieras.</p>
              {plans}
            </div>
          </aside>
        </div>
      </div>

      {!preview && c.fromPrice != null && <StickyCta label={`Entrar a mi Telegram desde $${c.fromPrice} USD`} />}
    </div>
  );
}
