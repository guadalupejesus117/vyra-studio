const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const looksLikePlaceholder = (value?: string) =>
  !value || /TU-PROYECTO|TU-ANON|CHANGE_ME|example/i.test(value)

export const isSupabaseConfigured =
  !looksLikePlaceholder(rawUrl) && !looksLikePlaceholder(rawAnonKey)

export function getSupabaseConfig(): { url: string; anonKey: string } {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase no está configurado. Revisa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.')
  }
  return { url: rawUrl as string, anonKey: rawAnonKey as string }
}

/** URL absoluta de una ruta hash de la app, para redirects de Supabase Auth. */
export function appUrl(route = '/inicio'): string {
  const base = import.meta.env.BASE_URL || '/vyra-studio/app/'
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  const cleanRoute = route.startsWith('/') ? route : `/${route}`
  return `${window.location.origin}${cleanBase}#${cleanRoute}`
}
