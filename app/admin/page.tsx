"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { supabase } from "@/lib/supabaseClient";
import { useSession } from "@/lib/useSession";
import Icon from "@/components/Icon";
import AdminStats from "@/components/AdminStats";
import {
  AREA_LABEL,
  REQUEST_STATUS_LABEL,
  priceLabel,
  type Area,
  type Service,
} from "@/lib/services";

// Panel de administración de VYRA. La pantalla se oculta a quien no es admin,
// pero la protección real está en la base de datos (RLS con is_admin()).

type Tab = "resumen" | "creadores" | "solicitudes" | "servicios" | "usuarios" | "ventas" | "payouts" | "portafolio";

type BalanceRow = {
  creator_id: string;
  display_name: string;
  username: string;
  sales_count: number;
  gross_usd: number;
  commission_usd: number;
  net_usd: number;
  paid_out_usd: number;
  balance_usd: number;
};

type ProfileRow = { id: string; email: string | null; public_name: string | null; role: string };
type CreatorRow = {
  id: string;
  profile_id: string | null;
  username: string;
  display_name: string;
  category: string | null;
  status: string;
  is_verified: boolean;
  subscribers: number;
  commission: number;
  created_at: string;
  content_type: string;
};
type RequestRow = {
  id: string;
  details: string | null;
  status: string;
  quoted_price_usd: number | null;
  admin_note: string | null;
  created_at: string;
  contact: string | null;
  services: { name: string } | null;
  creators: { display_name: string; username: string } | null;
  profiles: { email: string } | null;
};
type SubRow = {
  id: string;
  status: string;
  ends_at: string;
  profiles: { email: string | null } | null;
  creators: { display_name: string } | null;
  plans: { price_usd: number } | null;
};
type PaymentRow = {
  id: string;
  amount_usd: number;
  status: string;
  provider: string | null;
  kind: string;
  commission_usd: number;
  created_at: string;
  subscriptions: { creators: { display_name: string; commission: number } | null } | null;
};

const CREATOR_STATUS: Record<string, string> = {
  pending: "En revisión",
  active: "Activo",
  suspended: "Suspendido",
};

function d(s: string) {
  return new Date(s).toLocaleDateString("es-MX");
}

export default function AdminPage() {
  const session = useSession();
  const [tab, setTab] = useState<Tab>("resumen");
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [creators, setCreators] = useState<CreatorRow[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [balances, setBalances] = useState<BalanceRow[]>([]);
  const [kyc, setKyc] = useState<Record<string, KycRow>>({});
  const [planCount, setPlanCount] = useState<Record<string, number>>({});
  const [loaded, setLoaded] = useState(false);
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    const sb = supabase;
    const [p, c, r, s, su, pa, ba] = await Promise.all([
      sb.from("profiles").select("id, email, public_name, role").order("email"),
      sb
        .from("creators")
        .select("id, profile_id, username, display_name, category, status, is_verified, subscribers, commission, created_at, content_type")
        .order("created_at", { ascending: false }),
      sb
        .from("service_requests")
        .select("id, details, contact, status, quoted_price_usd, admin_note, created_at, services(name), creators(display_name, username), profiles(email)")
        .order("created_at", { ascending: false }),
      sb.from("services").select("id, area, name, description, price_usd, price_unit, is_active, sort").order("sort"),
      sb
        .from("subscriptions")
        .select("id, status, ends_at, profiles(email), creators(display_name), plans(price_usd)")
        .order("ends_at", { ascending: false }),
      sb
        .from("payments")
        .select("id, amount_usd, status, provider, kind, commission_usd, created_at, subscriptions(creators(display_name, commission))")
        .order("created_at", { ascending: false }),
      sb.rpc("creator_balances", { p_creator: null }),
    ]);
    const firstError = [p, c, r, s, su, pa, ba].find((x) => x.error)?.error;
    if (firstError) setFlash({ ok: false, text: `Error al cargar: ${firstError.message}` });
    setProfiles((p.data as ProfileRow[]) ?? []);
    setCreators((c.data as CreatorRow[]) ?? []);
    setRequests((r.data as unknown as RequestRow[]) ?? []);
    setServices((s.data as Service[]) ?? []);
    setSubs((su.data as unknown as SubRow[]) ?? []);
    setPayments((pa.data as unknown as PaymentRow[]) ?? []);
    setBalances((ba.data as BalanceRow[]) ?? []);
    const [{ data: k }, { data: pl }] = await Promise.all([
      sb.from("creator_private_info").select("*"),
      sb.from("plans").select("creator_id, is_active"),
    ]);
    setKyc(Object.fromEntries(((k as KycRow[]) ?? []).map((r) => [r.creator_id, r])));
    const counts: Record<string, number> = {};
    for (const r of (pl as { creator_id: string; is_active: boolean }[]) ?? []) {
      if (r.is_active) counts[r.creator_id] = (counts[r.creator_id] ?? 0) + 1;
    }
    setPlanCount(counts);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (session.role === "admin") load();
  }, [session.role, load]);

  async function run(label: string, fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setFlash(null);
    const { error } = await fn();
    setFlash(error ? { ok: false, text: `${label}: ${error.message}` } : { ok: true, text: `${label}: listo.` });
    await load();
  }

  if (!session.ready) {
    return (
      <>
        <SiteHeader />
        <main className="section-wrap inner-wrap">
          <p className="hero-lead">Cargando…</p>
        </main>
      </>
    );
  }

  if (session.role !== "admin") {
    return (
      <>
        <SiteHeader />
        <main className="section-wrap inner-wrap">
          <div className="section-kicker">ADMIN</div>
          <h2 className="inner-title">Acceso restringido</h2>
          <p className="hero-lead">
            Esta sección es solo para el equipo de VYRA.{" "}
            {session.userId ? (
              <Link className="under-link" href="/panel">
                Volver a mi panel <Icon name="arrow" />
              </Link>
            ) : (
              <Link className="under-link" href="/login?next=/admin">
                Iniciar sesión <Icon name="arrow" />
              </Link>
            )}
          </p>
        </main>
      </>
    );
  }

  const sb = supabase!;
  const now = Date.now();
  const activeSubs = subs.filter((s) => s.status === "active" && new Date(s.ends_at).getTime() > now);
  const paid = payments.filter((p) => p.status === "paid");
  const revenue = paid.reduce((a, p) => a + Number(p.amount_usd), 0);
  const commission = paid.reduce((a, p) => a + Number(p.commission_usd ?? 0), 0);
  const owed = balances.reduce((a, b) => a + Math.max(0, Number(b.balance_usd)), 0);
  const pendingCreators = creators.filter((c) => c.status === "pending");
  const openRequests = requests.filter((r) => r.status === "pending" || r.status === "in_progress");

  const tabs: { key: Tab; label: string }[] = [
    { key: "resumen", label: "Resumen" },
    { key: "creadores", label: `Creadores${pendingCreators.length ? ` (${pendingCreators.length})` : ""}` },
    { key: "solicitudes", label: `Solicitudes${openRequests.length ? ` (${openRequests.length})` : ""}` },
    { key: "servicios", label: "Servicios y precios" },
    { key: "usuarios", label: "Usuarios" },
    { key: "ventas", label: "Suscripciones y pagos" },
    { key: "payouts", label: "Pagos a creadores" },
    { key: "portafolio", label: "Portafolio" },
  ];

  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">ADMIN</div>
        <h2 className="inner-title">
          Panel de <span className="gradient-text">VYRA</span>
        </h2>

        <div className="admin-tabs">
          {tabs.map((t) => (
            <button
              key={t.key}
              className={`admin-tab${tab === t.key ? " on" : ""}`}
              onClick={() => setTab(t.key)}
              type="button"
            >
              {t.label}
            </button>
          ))}
        </div>

        {flash && <div className={flash.ok ? "auth-msg ce-ok" : "auth-msg"}>{flash.text}</div>}
        {!loaded && <p className="hero-lead">Cargando datos…</p>}

        {loaded && tab === "resumen" && (
          <>
            <div className="stat-grid">
              <Stat n={profiles.length} label="Usuarios registrados" />
              <Stat n={creators.filter((c) => c.status === "active").length} label="Creadores activos" />
              <Stat n={pendingCreators.length} label="Creadores por aprobar" />
              <Stat n={activeSubs.length} label="Suscripciones activas" />
              <Stat n={`$${revenue.toFixed(2)}`} label="Ventas cobradas" />
              <Stat n={`$${commission.toFixed(2)}`} label="Comisión VYRA" />
              <Stat n={`$${owed.toFixed(2)}`} label="Por pagar a creadores" />
              <Stat n={openRequests.length} label="Solicitudes abiertas" />
            </div>
            <AdminStats />
            <InviteForm onDone={(m) => { setFlash(m); load(); }} />
            <TelegramConnect onDone={setFlash} />
          </>
        )}

        {loaded && tab === "creadores" && (
          <div className="admin-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Creador</th>
                  <th>Estado</th>
                  <th>Tipo</th>
                  <th>Verificado</th>
                  <th>Comisión</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {creators.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <b>{c.display_name}</b>
                      <div className="ce-hint">
                        /creador/{c.username} · {c.category ?? "—"} · {d(c.created_at)}
                        {!c.profile_id && " · ejemplo"}
                      </div>
                    </td>
                    <td>
                      {CREATOR_STATUS[c.status] ?? c.status}
                      {c.profile_id && (
                        <KycReview
                          k={kyc[c.id]}
                          plans={planCount[c.id] ?? 0}
                          onDecide={(approve, note) =>
                            run(approve ? "Identidad aprobada" : "Verificación rechazada", async () => {
                              const r1 = await sb
                                .from("creator_private_info")
                                .update({ kyc_status: approve ? "approved" : "rejected", kyc_note: note || null })
                                .eq("creator_id", c.id);
                              if (r1.error || !approve) return r1;
                              return sb.from("creators").update({ is_verified: true }).eq("id", c.id);
                            })
                          }
                        />
                      )}
                    </td>
                    <td>
                      <select
                        className="auth-input"
                        value={c.content_type}
                        aria-label="Tipo de contenido"
                        onChange={(e) => run("Tipo de contenido", () => sb.from("creators").update({ content_type: e.target.value }).eq("id", c.id))}
                      >
                        <option value="general">General</option>
                        <option value="adult">+18</option>
                      </select>
                    </td>
                    <td>{c.is_verified ? "Sí" : "—"}</td>
                    <td>
                      <CommissionInput
                        value={c.commission}
                        onSave={(v) =>
                          run("Comisión", () => sb.from("creators").update({ commission: v }).eq("id", c.id))
                        }
                      />
                    </td>
                    <td>
                      {c.status !== "active" && (
                        <button
                          className="mini-btn"
                          onClick={() =>
                            run("Aprobar", async () => {
                              const k = kyc[c.id];
                              if (
                                c.profile_id &&
                                (!k || k.kyc_status === "none" || !k.agreement_accepted_at || !(planCount[c.id] > 0)) &&
                                !confirm("Esta creadora aún no completó identidad, contrato o planes. ¿Publicarla de todos modos?")
                              ) {
                                return { error: { message: "cancelado" } };
                              }
                              const r1 = await sb.from("creators").update({ status: "active" }).eq("id", c.id);
                              if (r1.error || !c.profile_id) return r1;
                              return sb
                                .from("profiles")
                                .update({ role: "creator" })
                                .eq("id", c.profile_id)
                                .eq("role", "user");
                            })
                          }
                        >
                          {c.status === "suspended" ? "Reactivar" : "Aprobar"}
                        </button>
                      )}
                      {c.status !== "suspended" && (
                        <button
                          className="mini-btn danger"
                          onClick={() =>
                            run("Suspender", () => sb.from("creators").update({ status: "suspended" }).eq("id", c.id))
                          }
                        >
                          Suspender
                        </button>
                      )}
                      <button
                        className="mini-btn"
                        onClick={() =>
                          run("Verificación", () =>
                            sb.from("creators").update({ is_verified: !c.is_verified }).eq("id", c.id)
                          )
                        }
                      >
                        {c.is_verified ? "Quitar verificación" : "Verificar"}
                      </button>
                      {c.status === "active" && (
                        <Link className="mini-btn" href={`/creador/${c.username}`} target="_blank">
                          Ver <Icon name="arrow" />
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {loaded && tab === "solicitudes" && (
          <>
            {requests.length === 0 && <div className="panel-empty">Aún no hay solicitudes.</div>}
            <div className="sub-list">
              {requests.map((r) => (
                <RequestEditor
                  key={r.id}
                  r={r}
                  onSave={(patch) =>
                    run("Solicitud", () => sb.from("service_requests").update(patch).eq("id", r.id))
                  }
                />
              ))}
            </div>
          </>
        )}

        {loaded && tab === "servicios" && (
          <>
            <NewServiceForm
              onAdd={(svc) => run("Nuevo servicio", () => sb.from("services").insert(svc))}
            />
            <div className="sub-list">
              {services.map((s) => (
                <ServiceEditor
                  key={s.id}
                  s={s}
                  onSave={(patch) => run("Servicio", () => sb.from("services").update(patch).eq("id", s.id))}
                />
              ))}
            </div>
          </>
        )}

        {loaded && tab === "usuarios" && (
          <div className="admin-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Correo</th>
                  <th>Nombre</th>
                  <th>Rol</th>
                  <th>Contraseña</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => (
                  <tr key={p.id}>
                    <td>{p.email ?? "—"}</td>
                    <td>{p.public_name ?? "—"}</td>
                    <td>
                      {p.id === session.userId ? (
                        <b>admin (tú)</b>
                      ) : (
                        <select
                          className="auth-input"
                          value={p.role}
                          onChange={(e) =>
                            run("Rol", () => sb.from("profiles").update({ role: e.target.value }).eq("id", p.id))
                          }
                        >
                          <option value="user">Usuario</option>
                          <option value="creator">Creador</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                    <td>{p.role !== "admin" && <RecoveryLink userId={p.id} onDone={setFlash} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {loaded && tab === "ventas" && (
          <>
            <h3 className="panel-section-title">Suscripciones</h3>
            <div className="admin-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Comprador</th>
                    <th>Creador</th>
                    <th>Precio</th>
                    <th>Vence</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {subs.map((s) => {
                    const act = s.status === "active" && new Date(s.ends_at).getTime() > now;
                    return (
                      <tr key={s.id}>
                        <td>{s.profiles?.email ?? "—"}</td>
                        <td>{s.creators?.display_name ?? "—"}</td>
                        <td>${s.plans?.price_usd ?? "—"}</td>
                        <td>{d(s.ends_at)}</td>
                        <td>
                          <span className={`sub-badge ${act ? "ok" : "off"}`}>{act ? "Activa" : "Inactiva"}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <h3 className="panel-section-title">Pagos</h3>
            <div className="admin-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Creador</th>
                    <th>Tipo</th>
                    <th>Monto</th>
                    <th>Comisión</th>
                    <th>Procesador</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td>{d(p.created_at)}</td>
                      <td>{p.subscriptions?.creators?.display_name ?? "—"}</td>
                      <td>{p.kind === "renewal" ? "Renovación" : "Alta"}</td>
                      <td>${Number(p.amount_usd).toFixed(2)}</td>
                      <td>${Number(p.commission_usd ?? 0).toFixed(2)}</td>
                      <td>{p.provider === "demo" ? "Simulado (antiguo)" : p.provider === "sandbox" ? "Prueba" : p.provider ?? "—"}</td>
                      <td>{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        {loaded && tab === "payouts" && (
          <div className="admin-scroll">
            <p className="ce-intro">
              Saldo = ventas cobradas − comisión de VYRA − lo ya pagado. Las creadoras con Stripe
              conectado reciben lo suyo solas (cuenta como pagado). A las demás envíales su saldo por
              PayPal, transferencia o cripto y regístralo aquí.
            </p>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Creador</th>
                  <th>Cobros</th>
                  <th>Ventas</th>
                  <th>Comisión</th>
                  <th>Neto</th>
                  <th>Pagado</th>
                  <th>Saldo</th>
                  <th>Registrar pago</th>
                </tr>
              </thead>
              <tbody>
                {balances
                  .filter((b) => Number(b.gross_usd) > 0 || Number(b.paid_out_usd) > 0)
                  .map((b) => (
                    <tr key={b.creator_id}>
                      <td><b>{b.display_name}</b></td>
                      <td>{b.sales_count}</td>
                      <td>${Number(b.gross_usd).toFixed(2)}</td>
                      <td>${Number(b.commission_usd).toFixed(2)}</td>
                      <td>${Number(b.net_usd).toFixed(2)}</td>
                      <td>${Number(b.paid_out_usd).toFixed(2)}</td>
                      <td><b>${Number(b.balance_usd).toFixed(2)}</b></td>
                      <td>
                        <PayoutForm
                          suggested={Math.max(0, Number(b.balance_usd))}
                          onSave={(v) =>
                            run("Pago a creador", () =>
                              sb.from("payouts").insert({ creator_id: b.creator_id, ...v })
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {balances.every((b) => Number(b.gross_usd) === 0) && (
              <div className="panel-empty">Aún no hay ventas cobradas.</div>
            )}
          </div>
        )}
        {loaded && tab === "portafolio" && <PortfolioAdmin userId={session.userId!} onFlash={setFlash} />}
      </main>
    </>
  );
}

type PortfolioItem = { id: string; title: string; kind: string; media_url: string; before_url: string | null; sort: number; is_public: boolean };

function PortfolioAdmin({ userId, onFlash }: { userId: string; onFlash: (m: { ok: boolean; text: string }) => void }) {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("imagen");
  const [file, setFile] = useState<File | null>(null);
  const [before, setBefore] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase!.from("portfolio_items").select("*").order("sort");
    setItems((data as PortfolioItem[]) ?? []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function up(f: File) {
    const ext = (f.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${userId}/portafolio_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;
    const r = await supabase!.storage.from("avatars").upload(path, f, { upsert: true, cacheControl: "86400" });
    if (r.error) throw r.error;
    return supabase!.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return onFlash({ ok: false, text: "Ponle un título." });
    if (!file && !url.trim()) return onFlash({ ok: false, text: "Sube un archivo o pega un enlace." });
    if (kind === "antes_despues" && !before) return onFlash({ ok: false, text: "Sube también la imagen de ANTES." });
    setBusy(true);
    try {
      const media_url = file ? await up(file) : url.trim();
      const before_url = kind === "antes_despues" && before ? await up(before) : null;
      const { error } = await supabase!.from("portfolio_items").insert({ title: title.trim(), kind, media_url, before_url, sort: items.length });
      if (error) throw error;
      setTitle("");
      setFile(null);
      setBefore(null);
      setUrl("");
      onFlash({ ok: true, text: "Agregado al portafolio. Ya aparece en la portada." });
      load();
    } catch (err) {
      onFlash({ ok: false, text: err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "No se pudo subir." });
    } finally {
      setBusy(false);
    }
  }

  async function patch(id: string, p: Partial<PortfolioItem>) {
    await supabase!.from("portfolio_items").update(p).eq("id", id);
    load();
  }
  async function remove(id: string) {
    await supabase!.from("portfolio_items").delete().eq("id", id);
    load();
  }

  return (
    <div>
      <p className="ce-intro">
        Sube aquí tus trabajos reales (videos editados, fotos, antes/después). Aparecen en la portada y en
        la página para creadoras, debajo de las demos. Usa solo material que tengas permiso de mostrar.
      </p>
      <form className="creator-editor" onSubmit={add}>
        <label className="ce-label">Título</label>
        <input className="auth-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Reel de lanzamiento — @creadora" />
        <label className="ce-label">Tipo</label>
        <select className="auth-input" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="imagen">Foto</option>
          <option value="video">Video (mp4, máx. ~50 MB)</option>
          <option value="antes_despues">Antes / después (2 fotos)</option>
        </select>
        {kind === "antes_despues" && (
          <>
            <label className="ce-label">Foto de ANTES</label>
            <input type="file" accept="image/*" className="ce-file" onChange={(e) => setBefore(e.target.files?.[0] ?? null)} />
          </>
        )}
        <label className="ce-label">{kind === "antes_despues" ? "Foto de DESPUÉS" : "Archivo"}</label>
        <input type="file" accept={kind === "video" ? "video/mp4,video/webm" : "image/*"} className="ce-file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {kind !== "antes_despues" && (
          <>
            <label className="ce-label">…o pega un enlace directo (https://…)</label>
            <input className="auth-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
          </>
        )}
        <div className="ce-actions">
          <button className="button button-primary" disabled={busy} type="submit">
            {busy ? "Subiendo…" : "Agregar al portafolio"} <Icon name="arrow" />
          </button>
        </div>
      </form>
      <div className="admin-scroll">
        <table className="admin-table">
          <thead>
            <tr><th>Título</th><th>Tipo</th><th>Visible</th><th></th></tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id}>
                <td><a href={it.media_url} target="_blank" rel="noreferrer">{it.title}</a></td>
                <td>{it.kind}</td>
                <td>
                  <input type="checkbox" checked={it.is_public} onChange={(e) => patch(it.id, { is_public: e.target.checked })} aria-label="Visible" />
                </td>
                <td><button type="button" className="admin-tab" onClick={() => remove(it.id)}>Quitar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <div className="panel-empty">Aún no hay trabajos. Mientras, la portada muestra las demos.</div>}
      </div>
    </div>
  );
}

function PayoutForm({
  suggested,
  onSave,
}: {
  suggested: number;
  onSave: (v: { amount_usd: number; method: string | null; reference: string | null }) => void;
}) {
  const [amount, setAmount] = useState(suggested ? suggested.toFixed(2) : "");
  const [method, setMethod] = useState("Paxum");
  const [ref, setRef] = useState("");
  return (
    <span style={{ display: "inline-flex", gap: 4, flexWrap: "wrap" }}>
      <input className="auth-input" style={{ width: 80 }} type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <input className="auth-input" style={{ width: 90 }} value={method} onChange={(e) => setMethod(e.target.value)} />
      <input className="auth-input" style={{ width: 90 }} placeholder="Referencia" value={ref} onChange={(e) => setRef(e.target.value)} />
      <button
        className="mini-btn"
        onClick={() => {
          const n = Number(amount);
          if (n > 0) onSave({ amount_usd: n, method: method.trim() || null, reference: ref.trim() || null });
        }}
      >
        Registrar
      </button>
    </span>
  );
}

function TelegramConnect({ onDone }: { onDone: (m: { ok: boolean; text: string }) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <h3 className="panel-section-title">Bot de Telegram</h3>
      <p className="ce-intro">
        Conecta el bot una vez (después de poner TELEGRAM_BOT_TOKEN en el servidor). Así se
        crean invitaciones de un solo uso y se saca a quien deja de pagar.
      </p>
      <button
        className="button button-light"
        disabled={busy}
        onClick={async () => {
          if (!supabase) return;
          setBusy(true);
          const { data } = await supabase.auth.getSession();
          const res = await fetch("/api/admin/telegram", {
            method: "POST",
            headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` },
          });
          const j = (await res.json().catch(() => ({}))) as { bot?: string; error?: string };
          setBusy(false);
          onDone(res.ok ? { ok: true, text: `Bot @${j.bot} conectado.` } : { ok: false, text: j.error ?? "Error" });
        }}
      >
        {busy ? "Conectando…" : "Conectar bot de Telegram"} <Icon name="arrow" />
      </button>
    </>
  );
}

type KycRow = {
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

const KYC_LABEL: Record<string, string> = {
  none: "Sin enviar",
  submitted: "Por revisar",
  approved: "Aprobada",
  rejected: "Rechazada",
};

function KycReview({ k, plans, onDecide }: { k?: KycRow; plans: number; onDecide: (approve: boolean, note: string) => void }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const status = k?.kyc_status ?? "none";
  async function view(path: string | null) {
    if (!path || !supabase) return;
    const { data, error } = await supabase.storage.from("kyc").createSignedUrl(path, 120);
    if (error || !data) return alert(error?.message ?? "No se pudo abrir");
    window.open(data.signedUrl, "_blank");
  }
  const age = k?.birthdate ? Math.floor((Date.now() - new Date(k.birthdate).getTime()) / (365.25 * 86400000)) : null;
  return (
    <div>
      <button className="mini-btn" onClick={() => setOpen((o) => !o)}>
        Identidad: {KYC_LABEL[status]} <Icon name={open ? "chevronUp" : "chevronDown"} size={14} />
      </button>
      {open && (
        <div className="kyc-box">
          <div>Planes activos: <b>{plans}</b> {plans === 0 && <span className="warn-txt">falta</span>}</div>
          <div>Nombre legal: <b>{k?.legal_name ?? "—"}</b></div>
          <div>Nacimiento: {k?.birthdate ?? "—"} {age !== null && <b>({age} años{age < 18 ? " — MENOR DE EDAD" : ""})</b>} · {k?.country ?? "—"}</div>
          <div>Cobro: {k?.stripe_ready ? "Stripe conectado (depósito automático)" : k?.stripe_account_id ? "Stripe (le faltan datos)" : `${k?.payout_method ?? "—"} · ${k?.payout_details ?? "—"}`}</div>
          <div>Contrato: {k?.agreement_accepted_at ? new Date(k.agreement_accepted_at).toLocaleDateString("es-MX") : "sin aceptar"}</div>
          {k?.kyc_note && <div>Nota: {k.kyc_note}</div>}
          <div style={{ marginTop: 6 }}>
            <button className="mini-btn" disabled={!k?.id_doc_path} onClick={() => view(k?.id_doc_path ?? null)}>Ver identificación</button>
            <button className="mini-btn" disabled={!k?.selfie_path} onClick={() => view(k?.selfie_path ?? null)}>Ver selfie</button>
          </div>
          {status !== "none" && (
            <div style={{ marginTop: 6 }}>
              <input className="auth-input" placeholder="Nota (si rechazas, el motivo)" value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="mini-btn" onClick={() => onDecide(true, note)}>Aprobar identidad</button>
              <button className="mini-btn danger" onClick={() => onDecide(false, note)}>Rechazar</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ n, label }: { n: number | string; label: string }) {
  return (
    <div className="stat-card">
      <b>{n}</b>
      <small>{label}</small>
    </div>
  );
}

function CommissionInput({ value, onSave }: { value: number; onSave: (v: number) => void }) {
  const [v, setV] = useState(String(Math.round(Number(value) * 100)));
  return (
    <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
      <input
        className="auth-input"
        style={{ width: 64 }}
        type="number"
        min={0}
        max={100}
        value={v}
        onChange={(e) => setV(e.target.value)}
      />
      %
      <button
        className="mini-btn"
        onClick={() => {
          const n = Number(v);
          if (Number.isFinite(n) && n >= 0 && n <= 100) onSave(n / 100);
        }}
      >
        OK
      </button>
    </span>
  );
}

function RequestEditor({
  r,
  onSave,
}: {
  r: RequestRow;
  onSave: (patch: { status: string; quoted_price_usd: number | null; admin_note: string | null }) => void;
}) {
  const [status, setStatus] = useState(r.status);
  const [quote, setQuote] = useState(r.quoted_price_usd === null ? "" : String(r.quoted_price_usd));
  const [note, setNote] = useState(r.admin_note ?? "");
  return (
    <div className="sub-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
      <div>
        <div className="sub-name">
          {r.services?.name ?? "Servicio"} · {r.creators?.display_name ?? r.profiles?.email ?? "Cliente"}
          {!r.creators && <span className="sub-badge" style={{ marginLeft: 8 }}>Cliente externo</span>}
        </div>
        <div className="sub-meta">
          {d(r.created_at)} · {REQUEST_STATUS_LABEL[r.status] ?? r.status}
          {r.details && ` · “${r.details}”`}
          {r.contact && ` · Contacto: ${r.contact}`}
          {r.creators && r.profiles?.email && ` · ${r.profiles.email}`}
        </div>
      </div>
      <div className="admin-row-form" style={{ margin: 0 }}>
        <select className="auth-input" value={status} onChange={(e) => setStatus(e.target.value)}>
          {Object.entries(REQUEST_STATUS_LABEL).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
        <input
          className="auth-input"
          type="number"
          min={0}
          placeholder="Cotización USD"
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
        />
        <input
          className="auth-input"
          placeholder="Nota para el creador"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button
          className="mini-btn"
          onClick={() =>
            onSave({
              status,
              quoted_price_usd: quote.trim() === "" ? null : Number(quote),
              admin_note: note.trim() || null,
            })
          }
        >
          Guardar
        </button>
      </div>
    </div>
  );
}

type ServicePatch = {
  area: Area;
  name: string;
  description: string | null;
  price_usd: number | null;
  price_unit?: "mes" | "unico" | null;
  is_active: boolean;
  sort: number;
};

function ServiceFields({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: ServicePatch;
  submitLabel: string;
  onSubmit: (s: ServicePatch) => void;
}) {
  const [area, setArea] = useState<Area>(initial.area);
  const [name, setName] = useState(initial.name);
  const [desc, setDesc] = useState(initial.description ?? "");
  const [price, setPrice] = useState(initial.price_usd === null ? "" : String(initial.price_usd));
  const [active, setActive] = useState(initial.is_active);
  const [unit, setUnit] = useState<string>(initial.price_unit ?? "");
  return (
    <div className="admin-row-form">
      <select className="auth-input" style={{ flex: "0 0 140px" }} value={area} onChange={(e) => setArea(e.target.value as Area)}>
        {(Object.keys(AREA_LABEL) as Area[]).map((a) => (
          <option key={a} value={a}>
            {AREA_LABEL[a]}
          </option>
        ))}
      </select>
      <input className="auth-input" placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} />
      <input className="auth-input" placeholder="Descripción" value={desc} onChange={(e) => setDesc(e.target.value)} />
      <input
        className="auth-input"
        style={{ flex: "0 0 130px" }}
        type="number"
        min={0}
        placeholder="Precio (vacío = cotizar)"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />
      <select className="auth-input" style={{ flex: "0 0 120px" }} value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="Unidad del precio">
        <option value="">Precio base</option>
        <option value="mes">Al mes</option>
        <option value="unico">Pago único</option>
      </select>
      <label className="ce-hint" style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Visible
      </label>
      <button
        className="mini-btn"
        onClick={() => {
          if (!name.trim()) return;
          onSubmit({
            area,
            name: name.trim(),
            description: desc.trim() || null,
            price_usd: price.trim() === "" ? null : Number(price),
            price_unit: unit === "mes" || unit === "unico" ? unit : null,
            is_active: active,
            sort: initial.sort,
          });
        }}
      >
        {submitLabel}
      </button>
    </div>
  );
}

function ServiceEditor({ s, onSave }: { s: Service; onSave: (p: ServicePatch) => void }) {
  return (
    <div className="sub-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
      <div className="sub-meta">
        {AREA_LABEL[s.area]} · {s.name} · {priceLabel(s.price_usd, s.price_unit)} {s.is_active ? "" : "· oculto"}
      </div>
      <ServiceFields initial={s} submitLabel="Guardar" onSubmit={onSave} />
    </div>
  );
}

function NewServiceForm({ onAdd }: { onAdd: (p: ServicePatch) => void }) {
  const [k, setK] = useState(0);
  return (
    <>
      <h3 className="panel-section-title">Agregar servicio</h3>
      <ServiceFields
        key={k}
        initial={{ area: "studio", name: "", description: null, price_usd: null, is_active: true, sort: 100 }}
        submitLabel="Agregar"
        onSubmit={(p) => {
          onAdd(p);
          setK((x) => x + 1);
        }}
      />
      <h3 className="panel-section-title">Servicios actuales</h3>
    </>
  );
}

// Enlace para poner contraseña nueva sin depender del correo de Supabase.
function RecoveryLink({ userId, onDone }: { userId: string; onDone: (m: { ok: boolean; text: string }) => void }) {
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function make() {
    if (!supabase) return;
    setBusy(true);
    const { data } = await supabase.auth.getSession();
    const res = await fetch("/api/admin/recovery-link", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` },
      body: JSON.stringify({ userId }),
    });
    const body = (await res.json().catch(() => ({}))) as { link?: string; error?: string };
    setBusy(false);
    if (!res.ok || !body.link) return onDone({ ok: false, text: body.error ?? "No se pudo crear el enlace." });
    setLink(body.link);
    try {
      await navigator.clipboard.writeText(body.link);
      onDone({ ok: true, text: "Enlace copiado. Mándaselo a la persona por Telegram o WhatsApp (es de un solo uso)." });
    } catch {
      onDone({ ok: true, text: "Enlace creado. Cópialo y mándaselo a la persona (es de un solo uso)." });
    }
  }

  if (link) return <input className="auth-input" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />;
  return (
    <button type="button" className="button button-ghost" disabled={busy} onClick={make}>
      {busy ? "Creando…" : "Enlace para cambiarla"}
    </button>
  );
}

function InviteForm({ onDone }: { onDone: (m: { ok: boolean; text: string }) => void }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !email.trim()) return;
    setBusy(true);
    const { data } = await supabase.auth.getSession();
    const res = await fetch("/api/admin/invite", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.session?.access_token ?? ""}`,
      },
      body: JSON.stringify({ email: email.trim() }),
    });
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (res.ok) {
      setEmail("");
      onDone({ ok: true, text: `Invitación enviada a ${email.trim()}.` });
    } else {
      onDone({ ok: false, text: body.error ?? "No se pudo enviar la invitación." });
    }
  }

  return (
    <>
      <h3 className="panel-section-title">Invitar a un creador</h3>
      <p className="ce-intro">
        Le llega un correo para crear su contraseña. Entra con rol de creador y arma su
        perfil desde su panel.
      </p>
      <form className="admin-row-form" onSubmit={invite}>
        <input
          className="auth-input"
          type="email"
          required
          placeholder="correo@creador.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="button button-primary" disabled={busy} type="submit">
          {busy ? "Enviando…" : "Enviar invitación"} <Icon name="arrow" />
        </button>
      </form>
    </>
  );
}
