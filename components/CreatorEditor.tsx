"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";


type Loaded = {
  id: string;
  username: string;
  display_name: string;
  category: string | null;
  bio: string | null;
  avatar_url: string | null;
  status: string;
  plans: { id: string; price_usd: number }[] | null;
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 24);
}

export default function CreatorEditor() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const [creatorId, setCreatorId] = useState<string | null>(null);
  const [planId, setPlanId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("pending");

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [category, setCategory] = useState("");
  const [bio, setBio] = useState("");
  const [telegram, setTelegram] = useState("");
  const [chatId, setChatId] = useState("");
  const [price, setPrice] = useState("5");

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let on = true;
    (async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id ?? null;
      if (!on) return;
      setUserId(uid);
      if (uid) {
        const { data: c } = await supabase
          .from("creators")
          .select(
            "id, username, display_name, category, bio, avatar_url, status, plans(id, price_usd)"
          )
          .eq("profile_id", uid)
          .maybeSingle();
        if (on && c) {
          const row = c as Loaded;
          setCreatorId(row.id);
          setUsername(row.username ?? "");
          setDisplayName(row.display_name ?? "");
          setCategory(row.category ?? "");
          setBio(row.bio ?? "");
          const { data: priv } = await supabase.rpc("creator_private", { p_creator: row.id });
          const pr = ((priv as { telegram_channel: string | null; telegram_chat_id: string | null }[]) ?? [])[0];
          setTelegram(pr?.telegram_channel ?? "");
          setChatId(pr?.telegram_chat_id ?? "");
          setAvatarUrl(row.avatar_url ?? null);
          setStatus(row.status ?? "active");
          const p = row.plans?.[0];
          if (p) {
            setPlanId(p.id);
            setPrice(String(p.price_usd));
          }
        }
      }
      if (on) setLoading(false);
    })();
    return () => {
      on = false;
    };
  }, []);

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) return;
    setMsg(null);

    const uname = slugify(username || displayName);
    if (!uname) {
      setMsg({ ok: false, text: "Pon un nombre de usuario (solo letras y números)." });
      return;
    }
    if (!displayName.trim()) {
      setMsg({ ok: false, text: "Pon tu nombre público." });
      return;
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum < 1) {
      setMsg({ ok: false, text: "El precio debe ser un número (mínimo 1)." });
      return;
    }

    setBusy(true);
    try {
      // 1) Subir foto si eligió una nueva
      let newAvatarUrl = avatarUrl;
      if (file) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        const path = `${userId}/avatar_${Date.now()}.${ext}`;
        const up = await supabase.storage
          .from("avatars")
          .upload(path, file, { upsert: true, cacheControl: "3600" });
        if (up.error) throw up.error;
        newAvatarUrl = supabase.storage.from("avatars").getPublicUrl(path)
          .data.publicUrl;
      }

      // 2) Crear o actualizar el creador
      const payload = {
        profile_id: userId,
        username: uname,
        display_name: displayName.trim(),
        category: category.trim() || null,
        bio: bio.trim() || null,
        telegram_channel: telegram.trim() || null,
        telegram_chat_id: chatId.trim() || null,
        avatar_url: newAvatarUrl,
        avatar_char: displayName.trim().charAt(0).toUpperCase(),
      };

      let cid = creatorId;
      if (cid) {
        const { error } = await supabase
          .from("creators")
          .update(payload)
          .eq("id", cid);
        if (error) throw error;
      } else {
        const { data: ins, error } = await supabase
          .from("creators")
          .insert(payload)
          .select("id, status")
          .single();
        if (error) throw error;
        cid = (ins as { id: string }).id;
        setCreatorId(cid);
        setStatus((ins as { status: string }).status ?? "pending");
      }

      // 3) Crear o actualizar el plan mensual
      if (planId) {
        const { error } = await supabase
          .from("plans")
          .update({ price_usd: priceNum })
          .eq("id", planId);
        if (error) throw error;
      } else {
        const { data: pins, error } = await supabase
          .from("plans")
          .insert({
            creator_id: cid,
            name: "Suscripción mensual",
            price_usd: priceNum,
            interval_days: 30,
          })
          .select("id")
          .single();
        if (error) throw error;
        setPlanId((pins as { id: string }).id);
      }

      setUsername(uname);
      setAvatarUrl(newAvatarUrl);
      setFile(null);
      setPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      setMsg({
        ok: true,
        text: creatorId
          ? "¡Cambios guardados!"
          : "¡Listo! Tu perfil quedó enviado a revisión. Aparecerá en el catálogo cuando VYRA lo apruebe.",
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : "No se pudo guardar.";
      const text = /duplicate|unique|23505/i.test(raw)
        ? "Ese nombre de usuario ya está tomado. Prueba otro."
        : raw;
      setMsg({ ok: false, text });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="hero-lead">Cargando…</p>;
  if (!userId)
    return (
      <p className="hero-lead">
        Inicia sesión para crear tu perfil de creador.{" "}
        <Link className="under-link" href="/login?next=/panel">
          Iniciar sesión ↗
        </Link>
      </p>
    );

  const shownAvatar = preview || avatarUrl;
  const initial = (displayName || "?").charAt(0).toUpperCase();

  return (
    <form className="creator-editor" onSubmit={save}>
      <div className="ce-avatar-row">
        <div className="ce-avatar">
          {shownAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shownAvatar} alt="Tu foto" />
          ) : (
            <span>{initial}</span>
          )}
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={onPickFile}
            className="ce-file"
          />
          <div className="ce-hint">Foto cuadrada (JPG/PNG). Se sube al guardar.</div>
        </div>
      </div>

      <label className="ce-label">Nombre público</label>
      <input
        className="auth-input"
        placeholder="Tu nombre o marca"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
      />

      <label className="ce-label">Usuario (para tu enlace)</label>
      <input
        className="auth-input"
        placeholder="ej. lunavega"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <div className="ce-hint">
        Tu perfil será <b>/creador/{slugify(username || displayName) || "usuario"}</b>
      </div>

      <label className="ce-label">Categoría</label>
      <input
        className="auth-input"
        placeholder="ej. Lifestyle, Fitness, Arte…"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />

      <label className="ce-label">Descripción</label>
      <textarea
        className="auth-input ce-textarea"
        placeholder="Cuenta de qué trata tu contenido"
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        rows={3}
      />

      <label className="ce-label">Canal privado de Telegram</label>
      <input
        className="auth-input"
        placeholder="@tucanal o https://t.me/..."
        value={telegram}
        onChange={(e) => setTelegram(e.target.value)}
      />

      <label className="ce-label">ID del canal para el bot (opcional, recomendado)</label>
      <input
        className="auth-input"
        placeholder="-100XXXXXXXXXX"
        value={chatId}
        onChange={(e) => setChatId(e.target.value)}
      />
      <div className="ce-hint">
        Agrega el bot de VYRA como administrador de tu canal privado y pega aquí su ID. Así
        cada suscriptor recibe una invitación personal de un solo uso y el bot lo saca cuando
        deja de pagar. Sin esto, se comparte el enlace general del canal.
      </div>

      <label className="ce-label">Precio mensual (USD)</label>
      <input
        className="auth-input"
        type="number"
        min={1}
        step={1}
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />

      <div className="ce-actions">
        <button className="button button-primary" disabled={busy} type="submit">
          {busy ? "Guardando…" : creatorId ? "Guardar cambios" : "Publicar mi perfil"}{" "}
          <span>↗</span>
        </button>
        {creatorId && username && status === "active" && (
          <Link className="button button-light" href={`/creador/${username}`}>
            Ver mi perfil ↗
          </Link>
        )}
      </div>

      {creatorId && status === "pending" && (
        <div className="ce-hint">
          Estado: <b>en revisión</b>. VYRA aprobará tu perfil para que aparezca en el catálogo.
        </div>
      )}
      {creatorId && status === "suspended" && (
        <div className="ce-hint">
          Estado: <b>suspendido</b>. Tu página no es visible. Escríbenos para revisarlo.
        </div>
      )}
      {msg && <div className={msg.ok ? "auth-msg ce-ok" : "auth-msg"}>{msg.text}</div>}
    </form>
  );
}
