"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export type SessionInfo = {
  ready: boolean;
  userId: string | null;
  email: string | null;
  role: "user" | "creator" | "admin" | null;
  wantsCreator: boolean;
};

// Sesión actual + rol (leído de profiles; la base de datos protege el rol).
export function useSession(): SessionInfo {
  const [info, setInfo] = useState<SessionInfo>({
    ready: false,
    userId: null,
    email: null,
    role: null,
    wantsCreator: false,
  });

  useEffect(() => {
    if (!supabase) {
      setInfo((i) => ({ ...i, ready: true }));
      return;
    }
    const sb = supabase;
    let on = true;

    async function load() {
      const { data } = await sb.auth.getUser();
      const u = data.user;
      let role: SessionInfo["role"] = null;
      if (u) {
        const { data: p } = await sb
          .from("profiles")
          .select("role")
          .eq("id", u.id)
          .maybeSingle();
        role = ((p as { role?: string } | null)?.role as SessionInfo["role"]) ?? "user";
      }
      if (on)
        setInfo({
          ready: true,
          userId: u?.id ?? null,
          email: u?.email ?? null,
          role,
          wantsCreator: Boolean(u?.user_metadata?.wants_creator),
        });
    }

    load();
    const { data: sub } = sb.auth.onAuthStateChange(() => load());
    return () => {
      on = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return info;
}
