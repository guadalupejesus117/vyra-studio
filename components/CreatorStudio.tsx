"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { authHeader } from "@/lib/access";
import ThemeFrame from "@/components/ThemeFrame";
import CreatorProfile, { type ProfileData } from "@/components/CreatorProfile";
import { ACCENTS, FONTS, TEMPLATES, cleanTheme, resolveTheme, type ThemeConfig } from "@/lib/themes";
import Icon from "@/components/Icon";

// Alta guiada de creadora, en 4 pasos (+ diseño opcional):
// 1 Tu página · 2 Telegram y precios · 3 Verificación (identidad + acuerdo) · 4 Cobro
// -> revisión de VYRA -> vende el acceso a su Telegram.
// La creadora NO sube su contenido a VYRA: solo unas fotos de presentación, sus redes y
// el enlace de su canal o grupo privado, que el bot entrega a quien paga.

type Creator = {
  id: string;
  username: string;
  display_name: string;
  category: string | null;
  bio: string | null;
  avatar_url: string | null;
  preview_urls: string[] | null;
  links: Record<string, string> | null;
  status: string;
  commission: number;
  theme: ThemeConfig | null;
  content_type: "general" | "adult";
};
type Plan = {
  id: string;
  name: string;
  description: string | null;
  price_usd: number;
  interval_days: number;
  is_active: boolean;
  sort: number;
};
type Private = {
  creator_id: string;
  legal_name: string | null;
  birthdate: string | null;
  country: string | null;
  id_doc_path: string | null;
  selfie_path: string | null;
  agreement_accepted_at: string | null;
  payout_method: string | null;
  payout_details: string | null;
  kyc_status: string;
  kyc_note: string | null;
  stripe_account_id?: string | null;
  stripe_ready?: boolean | null;
};

type Step = "perfil" | "estilo" | "planes" | "identidad" | "cobro";

const INTERVALS: { days: number; label: string }[] = [
  { days: 30, label: "Mensual (30 días)" },
  { days: 90, label: "Trimestral (90 días)" },
  { days: 180, label: "Semestral (180 días)" },
  { days: 365, label: "Anual (365 días)" },
];

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 24);
}

function errText(e: unknown, fallback: string) {
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return fallback;
}

function Msg({ m }: { m: { ok: boolean; text: string } | null }) {
  if (!m) return null;
  return <div className={m.ok ? "auth-msg ce-ok" : "auth-msg"}>{m.text}</div>;
}

export default function CreatorStudio({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(true);
  const [creator, setCreator] = useState<Creator | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [priv, setPriv] = useState<Private | null>(null);
  const [step, setStep] = useState<Step>("perfil");
  const [hasChannel, setHasChannel] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data: c } = await supabase
      .from("creators")
      .select("id, username, display_name, category, bio, avatar_url, preview_urls, links, status, commission, theme, content_type")
      .eq("profile_id", userId)
      .maybeSingle();
    const cr = (c as Creator) ?? null;
    setCreator(cr);
    if (cr) {
      const [{ data: p }, { data: pi }] = await Promise.all([
        supabase.from("plans").select("id, name, description, price_usd, interval_days, is_active, sort").eq("creator_id", cr.id).order("sort"),
        supabase.from("creator_private_info").select("*").eq("creator_id", cr.id).maybeSingle(),
      ]);
      setPlans((p as Plan[]) ?? []);
      setPriv((pi as Private) ?? null);
      const { data: pr } = await supabase.rpc("creator_private", { p_creator: cr.id });
      setHasChannel(!!((pr as { telegram_channel: string | null }[]) ?? [])[0]?.telegram_channel);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
    if (new URLSearchParams(window.location.search).has("connect")) setStep("cobro");
  }, [load]);

  if (loading) return <p className="hero-lead">Cargando…</p>;

  const done = {
    perfil: !!creator,
    planes: plans.some((p) => p.is_active) && hasChannel,
    identidad: !!priv && (priv.kyc_status === "submitted" || priv.kyc_status === "approved") && !!priv.agreement_accepted_at,
    cobro: !!priv?.stripe_ready || (!!priv?.payout_method && priv.payout_method !== "stripe" && !!priv?.payout_details),
  };
  const allDone = Object.values(done).every(Boolean);
  const doneAll: Record<Step, boolean> = { ...done, estilo: !!creator?.theme && Object.keys(creator.theme).length > 0 };
  const steps: { key: Step; label: string }[] = [
    { key: "perfil", label: "1. Tu página" },
    { key: "estilo", label: "Diseño (opcional)" },
    { key: "planes", label: "2. Telegram y precios" },
    { key: "identidad", label: "3. Verificación" },
    { key: "cobro", label: "4. Cómo te pagamos" },
  ];

  const next = (s: Step) => {
    const i = steps.findIndex((x) => x.key === s);
    if (i < steps.length - 1) setStep(steps[i + 1].key);
  };

  return (
    <div className="studio">
      <StatusCard creator={creator} priv={priv} allDone={allDone} done={done} />

      <div className="admin-tabs">
        {steps.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`admin-tab${step === s.key ? " on" : ""}`}
            disabled={s.key !== "perfil" && !creator}
            onClick={() => setStep(s.key)}
          >
            {doneAll[s.key] && <Icon name="check" size={13} />}
            {s.label}
          </button>
        ))}
      </div>

      {step === "perfil" && (
        <ProfileStep userId={userId} creator={creator} plans={plans} onSaved={async () => { await load(); next("perfil"); }} />
      )}
      {step === "estilo" && creator && (
        <StyleStep userId={userId} creator={creator} plans={plans} onSaved={async () => { await load(); next("estilo"); }} />
      )}
      {step === "planes" && creator && (
        <>
          <TelegramBox creator={creator} onSaved={load} />
          <PlansStep creatorId={creator.id} plans={plans} commission={creator.commission} reload={load} onNext={() => next("planes")} canNext={hasChannel} />
        </>
      )}
      {step === "identidad" && creator && (
        <IdentityStep userId={userId} creatorId={creator.id} priv={priv} commission={creator.commission} onSaved={async () => { await load(); next("identidad"); }} />
      )}
      {step === "cobro" && creator && (
        <PayoutStep creatorId={creator.id} adult={creator.content_type === "adult"} priv={priv} onSaved={async () => { await load(); next("cobro"); }} />
      )}
    </div>
  );
}

// ---------- Estado / progreso ----------

function StatusCard({
  creator,
  priv,
  allDone,
  done,
}: {
  creator: Creator | null;
  priv: Private | null;
  allDone: boolean;
  done: Record<string, boolean>;
}) {
  const [copied, setCopied] = useState(false);
  const count = Object.values(done).filter(Boolean).length;

  if (creator?.status === "active") {
    const url = typeof window !== "undefined" ? `${window.location.origin}/creador/${creator.username}` : "";
    return (
      <div className="access-box">
        <div className="access-title"><Icon name="check" /> Tu página está publicada y vendiendo</div>
        <div className="access-sub">Pon este enlace en tu bio de Instagram, TikTok o X. Quien paga entra solo a tu Telegram.</div>
        <div className="admin-row-form" style={{ margin: 0 }}>
          <input className="auth-input" readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
          <button
            className="button button-primary"
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(url);
              setCopied(true);
            }}
          >
            {copied ? "¡Copiado!" : "Copiar enlace"}
          </button>
          <Link className="button button-light" href={`/creador/${creator.username}`} target="_blank">
            Ver mi página <Icon name="arrow" />
          </Link>
        </div>
      </div>
    );
  }
  if (creator?.status === "suspended") {
    return <div className="panel-empty">Tu página está <b>suspendida</b>. Escríbenos para revisarlo.</div>;
  }
  if (priv?.kyc_status === "rejected") {
    return (
      <div className="panel-empty">
        <b>Hay que corregir tu verificación.</b> {priv.kyc_note ? `Motivo: ${priv.kyc_note}` : ""} Vuelve al paso 3.
      </div>
    );
  }
  if (allDone) {
    return (
      <div className="panel-empty">
        <b>¡Listo! Tu solicitud está en revisión.</b> VYRA revisa tu identidad y tu página (normalmente
        en menos de 24 h). En cuanto te aprueben, tu página se publica y puedes empezar a vender el acceso a tu Telegram.
      </div>
    );
  }
  return (
    <div className="panel-empty">
      <b>Completa los 4 pasos para empezar a vender</b> ({count}/4). Tu información de identidad y de
      cobro es privada: solo la ve el equipo de VYRA.
      <div className="progress"><i style={{ width: `${count * 25}%` }} /></div>
    </div>
  );
}

// ---------- 1. Perfil ----------

async function uploadPublic(userId: string, file: File, prefix: string) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${userId}/${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;
  const up = await supabase!.storage.from("avatars").upload(path, file, { upsert: true, cacheControl: "3600" });
  if (up.error) throw up.error;
  return supabase!.storage.from("avatars").getPublicUrl(path).data.publicUrl;
}

function LivePreview({ creator, draft, plans, theme }: { creator: Creator | null; draft?: Partial<ProfileData>; plans: Plan[]; theme: ThemeConfig | null }) {
  const active = plans.filter((p) => p.is_active);
  const sample = active.length ? active : [{ id: "x", name: "Telegram privado · mensual", price_usd: 9, interval_days: 30 } as Plan];
  const name = draft?.displayName ?? creator?.display_name ?? "";
  const data: ProfileData = {
    displayName: name || "Tu nombre",
    username: draft?.username ?? creator?.username ?? "usuario",
    category: draft?.category ?? creator?.category ?? "",
    bio: draft?.bio ?? creator?.bio ?? "",
    avatarUrl: draft?.avatarUrl !== undefined ? draft.avatarUrl : creator?.avatar_url ?? null,
    avatarChar: (name || "?").charAt(0).toUpperCase(),
    isVerified: creator?.status === "active",
    subscribers: 0,
    links: draft?.links ?? creator?.links ?? {},
    previewUrls: draft?.previewUrls ?? creator?.preview_urls ?? [],
    theme,
  };
  return (
    <div className="style-live">
      <span className="style-live-label">Vista previa en vivo · así la verán tus compradores</span>
      <div className="style-preview">
        <ThemeFrame theme={theme} contained>
          <CreatorProfile
            preview
            c={data}
            plans={
              <div className="plans-grid">
                {sample.slice(0, 2).map((p) => (
                  <div className="plan-card" key={p.id}>
                    <div className="plan-name">{p.name}</div>
                    <div className="plan-right">
                      <div className="plan-price">${Number(p.price_usd)}<small> USD</small></div>
                      <span className="button button-primary">Pagar y entrar</span>
                    </div>
                  </div>
                ))}
              </div>
            }
          />
        </ThemeFrame>
      </div>
    </div>
  );
}

function ProfileStep({ userId, creator, plans, onSaved }: { userId: string; creator: Creator | null; plans: Plan[]; onSaved: () => void }) {
  const [displayName, setDisplayName] = useState(creator?.display_name ?? "");
  const [username, setUsername] = useState(creator?.username ?? "");
  const [category, setCategory] = useState(creator?.category ?? "");
  const [contentType, setContentType] = useState<"general" | "adult">(creator?.content_type ?? "general");
  const [bio, setBio] = useState(creator?.bio ?? "");
  const [instagram, setInstagram] = useState(creator?.links?.instagram ?? "");
  const [tiktok, setTiktok] = useState(creator?.links?.tiktok ?? "");
  const [x, setX] = useState(creator?.links?.x ?? "");
  const [tgPublic, setTgPublic] = useState(creator?.links?.telegram ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(creator?.avatar_url ?? null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previews, setPreviews] = useState<string[]>(creator?.preview_urls ?? []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const prevRef = useRef<HTMLInputElement>(null);

  const avatarShown = useMemo(() => (avatarFile ? URL.createObjectURL(avatarFile) : avatarUrl), [avatarFile, avatarUrl]);

  function currentLinks() {
    const links: Record<string, string> = {};
    if (instagram.trim()) links.instagram = instagram.trim();
    if (tiktok.trim()) links.tiktok = tiktok.trim();
    if (x.trim()) links.x = x.trim();
    if (tgPublic.trim()) links.telegram = tgPublic.trim();
    return links;
  }

  async function addPreviews(files: FileList | null) {
    if (!files || !supabase) return;
    setBusy(true);
    setMsg(null);
    try {
      const room = 6 - previews.length;
      const urls: string[] = [];
      for (const f of Array.from(files).slice(0, room)) urls.push(await uploadPublic(userId, f, "preview"));
      setPreviews((p) => [...p, ...urls]);
      setMsg({ ok: true, text: "Fotos agregadas. Pulsa Guardar para publicarlas." });
    } catch (e) {
      setMsg({ ok: false, text: errText(e, "No se pudo subir.") });
    } finally {
      setBusy(false);
      if (prevRef.current) prevRef.current.value = "";
    }
  }

  function move(i: number, d: -1 | 1) {
    setPreviews((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const n = [...p];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setMsg(null);
    const uname = slugify(username || displayName);
    if (!displayName.trim()) return setMsg({ ok: false, text: "Pon tu nombre público." });
    if (!uname) return setMsg({ ok: false, text: "Pon un nombre de usuario (solo letras y números)." });
    setBusy(true);
    try {
      let av = avatarUrl;
      if (avatarFile) av = await uploadPublic(userId, avatarFile, "avatar");
      const payload = {
        profile_id: userId,
        username: uname,
        display_name: displayName.trim(),
        category: category.trim() || null,
        content_type: contentType,
        bio: bio.trim() || null,
        avatar_url: av,
        avatar_char: displayName.trim().charAt(0).toUpperCase(),
        preview_urls: previews,
        links: currentLinks(),
      };
      const { error } = creator
        ? await supabase.from("creators").update(payload).eq("id", creator.id)
        : await supabase.from("creators").insert(payload);
      if (error) throw error;
      setAvatarUrl(av);
      setAvatarFile(null);
      setMsg({ ok: true, text: "¡Guardado!" });
      onSaved();
    } catch (err) {
      const raw = errText(err, "No se pudo guardar.");
      setMsg({ ok: false, text: /duplicate|unique|23505/i.test(raw) ? "Ese usuario ya está tomado. Prueba otro." : raw });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="creator-editor style-step">
      <div className="style-layout">
        <form onSubmit={save}>
          <p className="ce-intro">
            <b>Aquí armas tu página de venta.</b> No subes tu contenido: solo unas fotos para presentarte,
            tus redes y una descripción de lo que hay en tu Telegram. A la derecha ves cómo queda.
          </p>

          <div className="de-sec">
            <h3 className="de-title"><Icon name="users" /> Quién eres</h3>
            <div className="ce-avatar-row">
              <label className="ce-avatar ce-avatar-pick" title="Cambiar foto de perfil">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {avatarShown ? <img src={avatarShown} alt="Tu foto" /> : <span>{(displayName || "?").charAt(0).toUpperCase()}</span>}
                <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)} aria-label="Foto de perfil" />
              </label>
              <div className="ce-hint">Toca el círculo para poner tu foto de perfil (cuadrada, JPG o PNG).</div>
            </div>
            <label className="ce-label">Nombre público</label>
            <input className="auth-input" placeholder="Tu nombre o marca" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            <label className="ce-label">Usuario (tu enlace)</label>
            <input className="auth-input" placeholder="ej. lunavega" value={username} onChange={(e) => setUsername(e.target.value)} />
            <div className="ce-hint">
              Tu página será <b>/creador/{slugify(username || displayName) || "usuario"}</b>
            </div>
            <label className="ce-label">Categoría</label>
            <input className="auth-input" placeholder="ej. Lifestyle, Fitness, Cosplay…" value={category} onChange={(e) => setCategory(e.target.value)} />
            <label className="ce-label">Tipo de página</label>
            <div className="pay-methods" role="radiogroup" aria-label="Tipo de página">
              <button type="button" role="radio" aria-checked={contentType === "general"} disabled={creator?.status === "active"} className={`pay-method${contentType === "general" ? " on" : ""}`} onClick={() => setContentType("general")}>
                <b>General</b>
                <small>Lifestyle, fitness, arte, música, educación… Cobro con tarjeta (Stripe) o cripto.</small>
              </button>
              <button type="button" role="radio" aria-checked={contentType === "adult"} disabled={creator?.status === "active"} className={`pay-method${contentType === "adult" ? " on" : ""}`} onClick={() => setContentType("adult")}>
                <b>Solo adultos (+18)</b>
                <small>Tu página pide confirmar la edad. Cobro con cripto (y tarjeta cuando se active el procesador +18).</small>
              </button>
            </div>
            {creator?.status === "active" && <p className="ce-help">Para cambiar el tipo de página, pídeselo a VYRA.</p>}
          </div>

          <div className="de-sec">
            <h3 className="de-title"><Icon name="chat" /> Qué vendes</h3>
            <label className="ce-label">Descripción: qué van a encontrar en tu Telegram</label>
            <textarea className="auth-input ce-textarea" rows={3} maxLength={600} placeholder="Ej.: mi canal privado con publicaciones toda la semana y chat conmigo los viernes." value={bio} onChange={(e) => setBio(e.target.value)} />
            <div className="ce-hint">{bio.length}/600</div>
          </div>

          <div className="de-sec">
            <h3 className="de-title"><Icon name="image" /> Fotos de presentación</h3>
            <p className="de-help">Hasta 6 fotos públicas para que te conozcan, sin desnudos. La primera es la que más se ve.</p>
            <div className="preview-grid">
              {previews.map((u, i) => (
                <div className="preview-item" key={u}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt={`Foto ${i + 1}`} />
                  <div className="preview-tools">
                    <button type="button" className="mini-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Mover antes">
                      <Icon name="up" size={13} />
                    </button>
                    <button type="button" className="mini-btn" disabled={i === previews.length - 1} onClick={() => move(i, 1)} aria-label="Mover después">
                      <Icon name="down" size={13} />
                    </button>
                    <button type="button" className="mini-btn danger" onClick={() => setPreviews((p) => p.filter((x) => x !== u))}>
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
              {previews.length < 6 && (
                <label className="preview-add">
                  <input ref={prevRef} type="file" accept="image/*" multiple disabled={busy} onChange={(e) => addPreviews(e.target.files)} aria-label="Agregar fotos" />
                  <Icon name="image" size={20} />
                  <span>{busy ? "Subiendo…" : "Agregar fotos"}</span>
                </label>
              )}
            </div>
          </div>

          <div className="de-sec">
            <h3 className="de-title"><Icon name="globe" /> Tus redes</h3>
            <p className="de-help">Aparecen como botones en tu página. Todas son opcionales.</p>
            <div className="social-inputs">
              <label><Icon name="instagram" size={16} /><input className="auth-input" placeholder="Instagram @usuario" value={instagram} onChange={(e) => setInstagram(e.target.value)} /></label>
              <label><Icon name="tiktok" size={16} /><input className="auth-input" placeholder="TikTok @usuario" value={tiktok} onChange={(e) => setTiktok(e.target.value)} /></label>
              <label><Icon name="x" size={16} /><input className="auth-input" placeholder="X @usuario" value={x} onChange={(e) => setX(e.target.value)} /></label>
              <label><Icon name="telegram" size={16} /><input className="auth-input" placeholder="Telegram público @usuario (no el privado)" value={tgPublic} onChange={(e) => setTgPublic(e.target.value)} /></label>
            </div>
            <div className="ce-hint">Tu canal privado (el que vendes) se pone en el paso 2 y nunca se muestra en tu página.</div>
          </div>

          <div className="ce-actions">
            <button className="button button-primary" disabled={busy} type="submit">
              {busy ? "Guardando…" : creator ? "Guardar y seguir" : "Crear mi página y seguir"} <Icon name="arrow" />
            </button>
          </div>
          <Msg m={msg} />
        </form>

        <LivePreview
          creator={creator}
          plans={plans}
          theme={creator?.theme ?? null}
          draft={{
            displayName,
            username: slugify(username || displayName) || "usuario",
            category,
            bio,
            avatarUrl: avatarShown,
            links: currentLinks(),
            previewUrls: previews.slice(0, 3),
          }}
        />
      </div>
    </div>
  );
}

// ---------- 2. Telegram ----------

function TelegramBox({ creator, onSaved }: { creator: Creator; onSaved: () => void }) {
  const [telegram, setTelegram] = useState("");
  const [chatId, setChatId] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.rpc("creator_private", { p_creator: creator.id }).then(({ data }) => {
      const pr = ((data as { telegram_channel: string | null; telegram_chat_id: string | null }[]) ?? [])[0];
      setTelegram(pr?.telegram_channel ?? "");
      setChatId(pr?.telegram_chat_id ?? "");
    });
  }, [creator.id]);

  async function save() {
    if (!supabase) return;
    setMsg(null);
    if (!telegram.trim()) return setMsg({ ok: false, text: "Pega el enlace de tu canal o grupo privado." });
    if (chatId.trim() && !/^-?\d{5,}$/.test(chatId.trim())) return setMsg({ ok: false, text: "El ID del canal son solo números (empieza con -100)." });
    setBusy(true);
    const { error } = await supabase
      .from("creators")
      .update({ telegram_channel: telegram.trim(), telegram_chat_id: chatId.trim() || null })
      .eq("id", creator.id);
    setBusy(false);
    if (error) return setMsg({ ok: false, text: errText(error, "No se pudo guardar.") });
    setMsg({ ok: true, text: "Telegram guardado. Ahora pon tus precios." });
    onSaved();
  }

  return (
    <div className="creator-editor tg-box">
      <h3 className="de-title"><Icon name="telegram" /> Tu Telegram privado (lo que vendes)</h3>
      <p className="de-help">
        Es el canal o grupo al que entra quien paga. Este enlace es secreto: no aparece en tu página, solo lo
        recibe el comprador después de pagar.
      </p>
      <label className="ce-label">Enlace de tu canal o grupo privado</label>
      <input className="auth-input" placeholder="https://t.me/+AbCdEf… o @tucanal" value={telegram} onChange={(e) => setTelegram(e.target.value)} />
      <details className="tg-how">
        <summary>Activar el bot (recomendado): entra quien paga y sale quien deja de pagar</summary>
        <ol>
          <li>En Telegram, abre tu canal o grupo y ve a Administradores.</li>
          <li>Agrega al bot de VYRA como administrador con permiso para invitar y expulsar miembros.</li>
          <li>Pega aquí abajo el ID de tu canal (empieza con -100). Si no sabes sacarlo, pide el servicio “Bot de acceso automático” y lo hacemos contigo.</li>
        </ol>
        <label className="ce-label">ID del canal o grupo</label>
        <input className="auth-input" placeholder="-100XXXXXXXXXX" value={chatId} onChange={(e) => setChatId(e.target.value)} />
      </details>
      <div className="ce-actions">
        <button className="button button-primary" type="button" disabled={busy} onClick={save}>
          {busy ? "Guardando…" : "Guardar mi Telegram"} <Icon name="arrow" />
        </button>
      </div>
      <Msg m={msg} />
    </div>
  );
}

// ---------- 2. Planes ----------

function PlansStep({ creatorId, plans, commission, reload, onNext, canNext }: { creatorId: string; plans: Plan[]; commission: number; reload: () => Promise<void>; onNext: () => void; canNext: boolean }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(p: Partial<Plan> & { id?: string }) {
    if (!supabase) return;
    setMsg(null);
    const price = Number(p.price_usd);
    if (!p.name?.trim()) return setMsg({ ok: false, text: "Ponle nombre al plan." });
    if (!Number.isFinite(price) || price < 3 || price > 500) return setMsg({ ok: false, text: "El precio debe estar entre $3 y $500 USD." });
    const row = {
      name: p.name.trim(),
      description: p.description?.trim() || null,
      price_usd: price,
      interval_days: p.interval_days ?? 30,
      is_active: p.is_active ?? true,
      sort: p.sort ?? plans.length,
    };
    const { error } = p.id
      ? await supabase.from("plans").update(row).eq("id", p.id)
      : await supabase.from("plans").insert({ ...row, creator_id: creatorId });
    if (error) return setMsg({ ok: false, text: error.message });
    setMsg({ ok: true, text: "Plan guardado." });
    await reload();
  }

  return (
    <div className="creator-editor">
      <h3 className="de-title">Precios de acceso a tu Telegram</h3>
      <p className="ce-intro">
        <b>Tú decides cuánto cuesta entrar.</b> Pon el precio de cada plan (de $3 a $500 USD) y debajo ves al
        instante cuánto te llega. Se cobra solo cada periodo hasta que cancelen; si no renuevan, el bot los
        saca. Lo que mejor funciona: un plan mensual accesible ($5–$15) y uno largo con descuento.
      </p>
      {plans.map((p) => (
        <PlanRow key={p.id} plan={p} commission={commission} onSave={save} />
      ))}
      {plans.length < 4 && (
        <>
          <h3 className="panel-section-title">{plans.length ? "Agregar otro plan" : "Tu primer plan"}</h3>
          <PlanRow
            key={`new-${plans.length}`}
            plan={{ id: "", name: plans.length ? "" : "Acceso mensual", description: "", price_usd: 9, interval_days: 30, is_active: true, sort: plans.length }}
            commission={commission}
            onSave={(p) => save({ ...p, id: undefined })}
          />
        </>
      )}
      <Msg m={msg} />
      {plans.some((p) => p.is_active) && (
        <div className="ce-actions">
          <button type="button" className="button button-primary" onClick={onNext} disabled={!canNext}>
            Seguir <Icon name="arrow" />
          </button>
          {!canNext && <span className="ce-hint">Guarda primero el enlace de tu Telegram (arriba).</span>}
        </div>
      )}
    </div>
  );
}

function PlanRow({ plan, commission, onSave }: { plan: Plan; commission: number; onSave: (p: Partial<Plan> & { id?: string }) => void }) {
  const [name, setName] = useState(plan.name);
  const [desc, setDesc] = useState(plan.description ?? "");
  const [price, setPrice] = useState(String(plan.price_usd));
  const [days, setDays] = useState(plan.interval_days);
  const [active, setActive] = useState(plan.is_active);
  return (
    <div className="plan-edit">
      <div className="pay-row">
        <input className="auth-input" placeholder="Nombre del plan (ej. VIP)" value={name} onChange={(e) => setName(e.target.value)} />
        <select className="auth-input" value={days} onChange={(e) => setDays(Number(e.target.value))}>
          {INTERVALS.map((i) => (
            <option key={i.days} value={i.days}>
              {i.label}
            </option>
          ))}
        </select>
        <label className="price-input">
          <span>$</span>
          <input type="number" min={3} max={500} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} aria-label="Precio USD" />
          <span>USD</span>
        </label>
      </div>
      <div className="price-net">
        {(() => {
          const v = Number(price);
          if (!Number.isFinite(v) || v < 3 || v > 500) return <span className="warn-txt">El precio va de $3 a $500 USD</span>;
          const net = v * (1 - Number(commission));
          const per = INTERVALS.find((i) => i.days === days)?.label.split(" ")[0].toLowerCase() ?? "";
          return (
            <>
              Recibes <b>${net.toFixed(2)} USD</b> por cada pago {per}
              <span> · comisión de VYRA {Math.round(Number(commission) * 100)}% (${(v - net).toFixed(2)})</span>
            </>
          );
        })()}
      </div>
      <input className="auth-input" placeholder="Qué incluye (opcional, ej. canal + grupo de chat)" value={desc} onChange={(e) => setDesc(e.target.value)} />
      <div className="admin-row-form" style={{ margin: 0 }}>
        {plan.id && (
          <label className="ce-hint" style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Visible
          </label>
        )}
        <button
          type="button"
          className="mini-btn"
          onClick={() => onSave({ id: plan.id || undefined, name, description: desc, price_usd: Number(price), interval_days: days, is_active: active, sort: plan.sort })}
        >
          {plan.id ? "Guardar plan" : "Agregar plan"}
        </button>
        <span className="ce-hint">El comprador ve y paga el equivalente en su moneda</span>
      </div>
    </div>
  );
}

// ---------- 3. Identidad ----------

function IdentityStep({ userId, creatorId, priv, commission, onSaved }: { userId: string; creatorId: string; priv: Private | null; commission: number; onSaved: () => void }) {
  const [agree, setAgree] = useState(!!priv?.agreement_accepted_at);
  const pct = Math.round(Number(commission) * 100);
  const [legalName, setLegalName] = useState(priv?.legal_name ?? "");
  const [birthdate, setBirthdate] = useState(priv?.birthdate ?? "");
  const [country, setCountry] = useState(priv?.country ?? "");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const approved = priv?.kyc_status === "approved";

  async function upload(file: File, kind: string) {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${userId}/${kind}_${Date.now()}.${ext}`;
    const up = await supabase!.storage.from("kyc").upload(path, file, { upsert: true });
    if (up.error) throw up.error;
    return path;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setMsg(null);
    if (!legalName.trim() || !birthdate || !country.trim()) return setMsg({ ok: false, text: "Completa nombre legal, fecha de nacimiento y país." });
    const age = (Date.now() - new Date(birthdate).getTime()) / (365.25 * 86400000);
    if (age < 18) return setMsg({ ok: false, text: "Debes ser mayor de 18 años." });
    if (!idFile && !priv?.id_doc_path) return setMsg({ ok: false, text: "Sube la foto de tu identificación." });
    if (!selfieFile && !priv?.selfie_path) return setMsg({ ok: false, text: "Sube la selfie con tu identificación." });
    if (!agree) return setMsg({ ok: false, text: "Acepta el acuerdo de creadoras para continuar." });
    setBusy(true);
    try {
      const id_doc_path = idFile ? await upload(idFile, "id") : priv?.id_doc_path;
      const selfie_path = selfieFile ? await upload(selfieFile, "selfie") : priv?.selfie_path;
      const { error } = await supabase.from("creator_private_info").upsert({
        creator_id: creatorId,
        legal_name: legalName.trim(),
        birthdate,
        country: country.trim(),
        id_doc_path,
        selfie_path,
        kyc_status: "submitted",
        agreement_accepted_at: priv?.agreement_accepted_at ?? new Date().toISOString(),
      });
      if (error) throw error;
      setMsg({ ok: true, text: "Enviado. VYRA revisará tus documentos." });
      onSaved();
    } catch (err) {
      setMsg({ ok: false, text: errText(err, "No se pudo enviar.") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="creator-editor" onSubmit={save}>
      <p className="ce-intro">
        Para pagarte, VYRA necesita confirmar quién eres y que eres mayor de edad. Estos datos son{" "}
        <b>privados</b>: solo los ve el equipo de VYRA y nunca aparecen en tu página.
      </p>
      {approved && <div className="auth-msg ce-ok">Identidad verificada.</div>}
      {priv?.kyc_status === "rejected" && <div className="auth-msg">Rechazada: {priv.kyc_note ?? "revisa tus documentos"}.</div>}
      <label className="ce-label">Nombre completo (como en tu identificación)</label>
      <input className="auth-input" value={legalName} onChange={(e) => setLegalName(e.target.value)} />
      <div className="pay-row">
        <div style={{ flex: 1 }}>
          <label className="ce-label">Fecha de nacimiento</label>
          <input className="auth-input" type="date" value={birthdate} onChange={(e) => setBirthdate(e.target.value)} style={{ width: "100%" }} />
        </div>
        <div style={{ flex: 1 }}>
          <label className="ce-label">País</label>
          <input className="auth-input" placeholder="México" value={country} onChange={(e) => setCountry(e.target.value)} style={{ width: "100%" }} />
        </div>
      </div>
      <label className="ce-label">Foto de tu identificación oficial (INE, pasaporte…) {priv?.id_doc_path && "· ya subida"}</label>
      <input type="file" accept="image/*,application/pdf" className="ce-file" onChange={(e) => setIdFile(e.target.files?.[0] ?? null)} />
      <label className="ce-label">Selfie sosteniendo tu identificación {priv?.selfie_path && "· ya subida"}</label>
      <input type="file" accept="image/*" className="ce-file" onChange={(e) => setSelfieFile(e.target.files?.[0] ?? null)} />

      <div className="legal-doc" style={{ fontSize: 13, marginTop: 18 }}>
        <p>
          <b>Resumen del acuerdo con VYRA</b> (texto completo en{" "}
          <Link href="/legal/creadoras" target="_blank">Acuerdo de creadoras</Link>):
        </p>
        <ul>
          <li>Tú fijas tus precios. Por cada cobro, VYRA se queda con el <b>{pct}%</b> y tú con el <b>{100 - pct}%</b>.</li>
          <li>VYRA cobra a tus compradores, les da acceso a tu Telegram con el bot y te deposita lo tuyo.</li>
          <li>Eres mayor de edad y las fotos de tu página son tuyas (o tienes permiso), con el consentimiento de quien aparezca.</li>
          <li>Lo que publiques en tu Telegram es tu responsabilidad y debe respetar las Normas de la comunidad.</li>
          <li>Reembolsos y contracargos se descuentan del saldo. Puedes irte cuando quieras; se te paga lo pendiente.</li>
        </ul>
      </div>
      {priv?.agreement_accepted_at ? (
        <div className="auth-msg ce-ok">Acuerdo aceptado el {new Date(priv.agreement_accepted_at).toLocaleDateString("es-MX")}.</div>
      ) : (
        <label className="age-check">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          Leí y acepto el Acuerdo de creadoras, los Términos y las Normas de la comunidad.
        </label>
      )}
      <div className="ce-actions">
        <button className="button button-primary" disabled={busy} type="submit">
          {busy ? "Enviando…" : "Enviar verificación y seguir"} <Icon name="arrow" />
        </button>
      </div>
      <Msg m={msg} />
    </form>
  );
}

// ---------- 4. Cobro ----------

const CONNECT_COUNTRIES: [string, string][] = [
  ["MX", "México"],
  ["US", "Estados Unidos"],
  ["ES", "España"],
  ["CA", "Canadá"],
  ["GB", "Reino Unido"],
  ["FR", "Francia"],
  ["DE", "Alemania"],
  ["IT", "Italia"],
  ["PT", "Portugal"],
  ["BR", "Brasil"],
];

function PayoutStep({ creatorId, adult, priv, onSaved }: { creatorId: string; adult: boolean; priv: Private | null; onSaved: () => void }) {
  const [method, setMethod] = useState(priv?.payout_method && priv.payout_method !== "stripe" ? priv.payout_method : "paypal");
  const [details, setDetails] = useState(priv?.payout_method !== "stripe" ? priv?.payout_details ?? "" : "");
  const [country, setCountry] = useState("MX");
  const [stripeState, setStripeState] = useState<{ enabled: boolean; connected: boolean; ready: boolean; pending?: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const savedRef = useRef(false);

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const res = await fetch("/api/connect/status", { method: "POST", headers: await authHeader() });
        const j = await res.json();
        if (!on) return;
        setStripeState(res.ok ? j : { enabled: false, connected: false, ready: false });
        if (j.ready && !savedRef.current && !priv?.stripe_ready) {
          savedRef.current = true;
          onSaved();
        }
      } catch {
        if (on) setStripeState({ enabled: false, connected: false, ready: false });
      }
    })();
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function connect() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/connect/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeader()) },
        body: JSON.stringify({ country }),
      });
      const j = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !j.url) throw new Error(j.error ?? "No se pudo abrir Stripe.");
      window.location.href = j.url;
    } catch (err) {
      setMsg({ ok: false, text: errText(err, "No se pudo abrir Stripe.") });
      setBusy(false);
    }
  }

  async function openDashboard() {
    const res = await fetch("/api/connect/dashboard", { method: "POST", headers: await authHeader() });
    const j = (await res.json()) as { url?: string; error?: string };
    if (j.url) window.open(j.url, "_blank", "noopener");
    else setMsg({ ok: false, text: j.error ?? "No se pudo abrir tu panel de Stripe." });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    if (!details.trim()) return setMsg({ ok: false, text: "Escribe a dónde te depositamos." });
    setBusy(true);
    const { error } = await supabase
      .from("creator_private_info")
      .upsert({ creator_id: creatorId, payout_method: method, payout_details: details.trim() });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    setMsg({ ok: true, text: "Guardado." });
    onSaved();
  }

  const st = stripeState;
  return (
    <div className="creator-editor">
      <p className="ce-intro">
        Tus compradores pagan con tarjeta desde cualquier país, en su moneda. De cada cobro VYRA se queda su
        comisión y el resto es tuyo. Elige cómo quieres recibirlo:
      </p>

      {adult && (
        <p className="ce-help">
          Tu página es +18: Stripe no acepta ese contenido, así que VYRA recibe los cobros y te paga tu parte
          cada semana por transferencia, PayPal o cripto.
        </p>
      )}
      {!adult && (
      <div className="payout-option">
        <div className="payout-head">
          <b><Icon name="bolt" /> Depósito automático con Stripe</b> <span className="tag-reco">Recomendado</span>
        </div>
        <p className="ce-help">
          Conectas tu cuenta una sola vez (Stripe te pide tus datos y tu cuenta bancaria) y cada venta te
          llega sola, sin esperar a que VYRA te pague.
        </p>
        {!st ? (
          <p className="ce-help">Revisando…</p>
        ) : !st.enabled ? (
          <p className="ce-help">Aún no está activado en VYRA. Mientras, usa la opción de abajo.</p>
        ) : st.ready ? (
          <>
            <div className="auth-msg ce-ok">Cuenta de Stripe conectada. Tus ventas se depositan solas.</div>
            <button type="button" className="button button-light" onClick={openDashboard}>
              Ver mis depósitos <Icon name="arrow" />
            </button>
          </>
        ) : (
          <>
            {st.connected && (
              <div className="auth-msg">A Stripe le faltan datos tuyos para activar tus depósitos. Continúa donde te quedaste.</div>
            )}
            <div className="pay-row">
              {!st.connected && (
                <select className="auth-input" value={country} onChange={(e) => setCountry(e.target.value)} aria-label="País">
                  {CONNECT_COUNTRIES.map(([c, n]) => (
                    <option key={c} value={c}>{n}</option>
                  ))}
                </select>
              )}
              <button type="button" className="button button-primary" disabled={busy} onClick={connect}>
                {busy ? "Abriendo Stripe…" : st.connected ? "Continuar en Stripe" : "Conectar con Stripe"} <Icon name="arrow" />
              </button>
            </div>
            <p className="ce-help">¿Tu país no está en la lista? Usa PayPal o cripto abajo y VYRA te paga tu saldo.</p>
          </>
        )}
      </div>
      )}

      <form className="payout-option" onSubmit={save}>
        <div className="payout-head">
          <b>Otra forma de cobro</b> <span className="ce-help">(VYRA te paga tu saldo cada semana)</span>
        </div>
        <label className="ce-label">Método</label>
        <select className="auth-input" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="paypal">PayPal</option>
          <option value="transferencia">Transferencia bancaria (CLABE / IBAN / cuenta)</option>
          <option value="cripto">Cripto (USDT)</option>
          <option value="otro">Otro</option>
        </select>
        <label className="ce-label">Datos para depositarte</label>
        <textarea
          className="auth-input ce-textarea"
          rows={3}
          placeholder="Correo de PayPal · o banco, titular y CLABE · o dirección USDT (red TRC20)"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
        <div className="ce-actions">
          <button className="button button-primary" disabled={busy} type="submit">
            {busy ? "Guardando…" : "Guardar y seguir"} <Icon name="arrow" />
          </button>
        </div>
      </form>
      <Msg m={msg} />
    </div>
  );
}

// ---------- Diseño de la página ----------

function ImageDrop({ label, url, cover, busy, onFile, onClear }: { label: string; url: string | null | undefined; cover?: boolean; busy: boolean; onFile: (f: File) => void; onClear: () => void }) {
  return (
    <>
      <label className={`de-drop${url ? " has" : ""}${cover ? " cover" : ""}`} style={url ? { backgroundImage: `url("${url}")` } : undefined}>
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} aria-label={label} />
        <span className="de-drop-txt">
          <Icon name="image" size={20} />
          {busy ? "Subiendo…" : url ? "Cambiar imagen" : label}
        </span>
      </label>
      {url && (
        <button type="button" className="de-link" onClick={onClear}>
          Quitar imagen
        </button>
      )}
    </>
  );
}

function StyleStep({ userId, creator, plans, onSaved }: { userId: string; creator: Creator; plans: Plan[]; onSaved: () => void }) {
  const init = resolveTheme(creator.theme);
  const [t, setT] = useState<ThemeConfig>({
    template: init.tpl.key,
    accent: init.accent,
    font: init.font.key,
    cover_url: init.coverUrl,
    bg_url: init.bgUrl,
    overlay: init.overlay,
    blur: init.blur,
  });
  const [uploading, setUploading] = useState<"cover" | "bg" | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (p: Partial<ThemeConfig>) => setT((x) => ({ ...x, ...p }));

  async function upload(file: File, kind: "cover" | "bg") {
    if (file.size > 5 * 1024 * 1024) return setMsg({ ok: false, text: "La imagen debe pesar menos de 5 MB." });
    setUploading(kind);
    setMsg(null);
    try {
      const url = await uploadPublic(userId, file, kind === "cover" ? "portada" : "fondo");
      set(kind === "cover" ? { cover_url: url } : { bg_url: url });
    } catch (err) {
      setMsg({ ok: false, text: errText(err, "No se pudo subir la imagen.") });
    } finally {
      setUploading(null);
    }
  }

  async function save() {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from("creators").update({ theme: cleanTheme(t) }).eq("id", creator.id);
    setBusy(false);
    if (error) return setMsg({ ok: false, text: errText(error, "No se pudo guardar.") });
    setMsg({ ok: true, text: "Guardado. Tu página ya se ve así." });
    onSaved();
  }

  return (
    <div className="creator-editor style-step">
      <div className="style-layout">
        <div>
          <div className="de-sec">
            <h3 className="de-title"><Icon name="image" /> Portada</h3>
            <p className="de-help">La imagen ancha de arriba. Recomendado: horizontal, 1600 × 500 px o más.</p>
            <ImageDrop label="Subir portada" url={t.cover_url} cover busy={uploading === "cover"} onFile={(f) => upload(f, "cover")} onClear={() => set({ cover_url: null })} />
          </div>

          <div className="de-sec">
            <h3 className="de-title"><Icon name="layers" /> Fondo de la página</h3>
            <p className="de-help">Una foto tuya detrás de todo. Si no subes una, se usa el ambiente que elijas abajo.</p>
            <ImageDrop label="Subir imagen de fondo" url={t.bg_url} busy={uploading === "bg"} onFile={(f) => upload(f, "bg")} onClear={() => set({ bg_url: null })} />
            {t.bg_url && (
              <>
                <div className="de-row">
                  <span className="de-help" style={{ minWidth: 90 }}>Oscurecer</span>
                  <input className="de-range" type="range" min={0} max={85} value={t.overlay ?? 45} onChange={(e) => set({ overlay: Number(e.target.value) })} aria-label="Oscurecer fondo" />
                </div>
                <label className="de-check">
                  <input type="checkbox" checked={!!t.blur} onChange={(e) => set({ blur: e.target.checked })} /> Desenfocar el fondo (el texto se lee mejor)
                </label>
              </>
            )}
          </div>

          <div className="de-sec">
            <h3 className="de-title"><Icon name="grid" /> Ambiente</h3>
            <div className="tpl-grid">
              {TEMPLATES.map((x) => (
                <button key={x.key} type="button" className={`tpl-chip${t.template === x.key ? " on" : ""}`} onClick={() => set({ template: x.key, accent: x.accent })} aria-pressed={t.template === x.key}>
                  <i style={{ background: x.bg }} />
                  <span>{x.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="de-sec">
            <h3 className="de-title"><Icon name="palette" /> Color de acento</h3>
            <p className="de-help">Botones, insignia de verificada y detalles.</p>
            <div className="swatches">
              {ACCENTS.map((a) => (
                <button key={a} type="button" className={`swatch${t.accent === a ? " on" : ""}`} style={{ background: a }} onClick={() => set({ accent: a })} aria-label={`Color ${a}`} />
              ))}
              <label className="swatch swatch-custom" title="Otro color">
                <input type="color" value={t.accent} onChange={(e) => set({ accent: e.target.value })} aria-label="Elegir otro color" />
              </label>
            </div>
          </div>

          <div className="de-sec">
            <h3 className="de-title">Tipografía del nombre</h3>
            <div className="font-row">
              {FONTS.map((f) => (
                <button key={f.key} type="button" className={`font-chip${t.font === f.key ? " on" : ""}`} style={{ fontFamily: f.css }} onClick={() => set({ font: f.key })}>
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <div className="ce-actions">
            <button className="button button-primary" disabled={busy || !!uploading} type="button" onClick={save}>
              {busy ? "Guardando…" : "Guardar diseño"} <Icon name="arrow" />
            </button>
            <a className="button button-light" href={`/creador/${creator.username}`} target="_blank" rel="noreferrer">
              Ver mi página <Icon name="arrow" />
            </a>
          </div>
          <Msg m={msg} />
        </div>

        <LivePreview creator={creator} plans={plans} theme={t} />
      </div>
    </div>
  );
}
