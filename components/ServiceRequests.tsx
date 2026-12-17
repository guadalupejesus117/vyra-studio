"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Icon from "@/components/Icon";
import {
  AREA_LABEL,
  REQUEST_STATUS_LABEL,
  priceLabel,
  type Service,
} from "@/lib/services";

type Req = {
  id: string;
  details: string | null;
  status: string;
  quoted_price_usd: number | null;
  admin_note: string | null;
  created_at: string;
  services: { name: string; area: string } | null;
};

export default function ServiceRequests({ userId }: { userId: string }) {
  const [creatorId, setCreatorId] = useState<string | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [loading, setLoading] = useState(true);
  const [serviceId, setServiceId] = useState("");
  const [details, setDetails] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function load() {
    if (!supabase) return;
    const [{ data: c }, { data: s }, { data: r }] = await Promise.all([
      supabase.from("creators").select("id").eq("profile_id", userId).maybeSingle(),
      supabase
        .from("services")
        .select("id, area, name, description, price_usd, price_unit, is_active, sort")
        .eq("is_active", true)
        .order("sort"),
      supabase
        .from("service_requests")
        .select("id, details, status, quoted_price_usd, admin_note, created_at, services(name, area)")
        .eq("requested_by", userId)
        .order("created_at", { ascending: false }),
    ]);
    setCreatorId((c as { id: string } | null)?.id ?? null);
    setServices((s as Service[]) ?? []);
    setReqs((r as unknown as Req[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    if (!serviceId) {
      setMsg({ ok: false, text: "Elige un servicio." });
      return;
    }
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.from("service_requests").insert({
      creator_id: creatorId,
      requested_by: userId,
      service_id: serviceId,
      details: details.trim() || null,
      contact: contact.trim() || null,
    });
    setBusy(false);
    if (error) {
      setMsg({ ok: false, text: error.message });
      return;
    }
    setServiceId("");
    setDetails("");
    setContact("");
    setMsg({ ok: true, text: "¡Solicitud enviada! El equipo de Enlazo te responderá aquí." });
    load();
  }

  if (loading) return <p className="hero-lead">Cargando…</p>;
  const areas = (["telegram", "studio", "platform"] as const).filter((a) => services.some((s) => s.area === a));

  return (
    <>
      <form className="creator-editor" onSubmit={submit}>
        <label className="ce-label">Servicio</label>
        <select
          className="auth-input"
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
        >
          <option value="">Elige un servicio…</option>
          {areas.map((a) => (
            <optgroup key={a} label={AREA_LABEL[a]}>
              {services
                .filter((s) => s.area === a)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {priceLabel(s.price_usd, s.price_unit)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <label className="ce-label">¿Qué necesitas?</label>
        <textarea
          className="auth-input ce-textarea"
          rows={3}
          placeholder="Ej.: tengo un canal de Telegram con 300 miembros y quiero que el bot saque a quien no pague. / Tengo 5 videos y necesito tapar mi cara."
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
        <label className="ce-label">¿Cómo te contactamos? (opcional)</label>
        <input
          className="auth-input"
          placeholder="Tu usuario de Telegram o tu WhatsApp"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
        />
        <div className="ce-actions">
          <button className="button button-primary" disabled={busy} type="submit">
            {busy ? "Enviando…" : "Enviar solicitud"} <Icon name="arrow" />
          </button>
        </div>
        {msg && <div className={msg.ok ? "auth-msg ce-ok" : "auth-msg"}>{msg.text}</div>}
      </form>

      {reqs.length > 0 && (
        <div className="sub-list" style={{ marginTop: 18 }}>
          {reqs.map((r) => (
            <div className="sub-row" key={r.id}>
              <div className="sub-main">
                <div className="sub-name">{r.services?.name ?? "Servicio"}</div>
                <div className="sub-meta">
                  {new Date(r.created_at).toLocaleDateString("es-MX")}
                  {r.quoted_price_usd !== null && ` · Cotización: $${r.quoted_price_usd} USD`}
                  {r.admin_note && ` · Enlazo: ${r.admin_note}`}
                </div>
              </div>
              <span className={`sub-badge ${r.status === "canceled" ? "off" : "ok"}`}>
                {REQUEST_STATUS_LABEL[r.status] ?? r.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
