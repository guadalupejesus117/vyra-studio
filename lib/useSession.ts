"use client";

import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabase } from "./lazySupabase";

export type SessionInfo = {
  ready: boolean;
  userId: string | null;
  email: string | null;
  role: "user" | "creator" | "admin" | null;
  wantsCreator: boolean;
};

// Sesión actual + rol (leído de profiles; la base de datos protege el rol).
// Supabase se carga en diferido para no frenar la primera pintura de la página.
export function useSession(): SessionInfo {
  const [info, setInfo] = useState<SessionInfo>({
    ready: false,
    userId: null,
    email: null,
    role: null,
    wantsCreator: false,
  });

  useEffect(() => {
    let on = true;
    let unsubscribe = () => {};

    async function load(sb: SupabaseClient) {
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

    getSupabase().then((sb) => {
      if (!on) return;
      if (!sb) {
        setInfo((i) => ({ ...i, ready: true }));
        return;
      }
      load(sb);
      const { data: sub } = sb.auth.onAuthStateChange(() => load(sb));
      unsubscribe = () => sub.subscription.unsubscribe();
    });

    return () => {
      on = false;
      unsubscribe();
    };
  }, []);

  return info;
}
