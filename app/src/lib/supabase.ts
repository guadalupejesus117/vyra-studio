import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseConfig } from './env'

const STORAGE_MODE_KEY = 'vyra.auth.storage'
let client: SupabaseClient | null = null

function storageTarget(): Storage {
  const mode = sessionStorage.getItem(STORAGE_MODE_KEY)
  return mode === 'session' ? sessionStorage : localStorage
}

/**
 * Cliente público. La anon key es segura para el navegador SOLO si RLS está activo.
 * Nunca se usa service_role aquí.
 */
export function getSupabase(): SupabaseClient {
  if (!client) {
    const { url, anonKey } = getSupabaseConfig()
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: {
          getItem: (key) => storageTarget().getItem(key),
          setItem: (key, value) => storageTarget().setItem(key, value),
          removeItem: (key) => {
            localStorage.removeItem(key)
            sessionStorage.removeItem(key)
          },
        },
      },
    })
  }
  return client
}

/** true = localStorage (recordar), false = sessionStorage (solo esta pestaña). */
export function setRememberSession(remember: boolean): void {
  sessionStorage.setItem(STORAGE_MODE_KEY, remember ? 'local' : 'session')
}

export function isSessionRemembered(): boolean {
  return sessionStorage.getItem(STORAGE_MODE_KEY) !== 'session'
}
