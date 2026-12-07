import type { AuthError, PostgrestError, Session, User } from '@supabase/supabase-js'
import { appUrl } from './env'
import { getSupabase, setRememberSession } from './supabase'

export interface Profile {
  id: string
  email: string
  first_name: string
  last_name: string
  public_name: string | null
  username: string | null
  avatar_path: string | null
  bio: string | null
  country: string | null
  preferences: Record<string, boolean>
  onboarding_completed: boolean
  created_at: string
  updated_at: string
}

export interface SignUpInput {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface OnboardingInput {
  publicName: string
  username: string
  bio: string | null
  country: string
  preferences: Record<string, boolean>
  avatarPath: string | null
}

type KnownError = AuthError | PostgrestError | Error | { message?: string }

function readableError(error: KnownError, fallback: string): string {
  const message = error?.message ?? ''
  if (/invalid login credentials/i.test(message)) return 'Correo o contraseña incorrectos.'
  if (/email not confirmed/i.test(message)) return 'Tu correo aún no está confirmado. Revisa tu bandeja de entrada.'
  if (/already registered|email_address_exists|duplicate key/i.test(message)) {
    return 'Ya existe una cuenta con ese correo electrónico.'
  }
  if (/rate limit|too many requests/i.test(message)) {
    return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
  }
  if (/user not found/i.test(message)) return 'No encontramos una cuenta con ese correo.'
  if (/weak password|password should be/i.test(message)) {
    return 'La contraseña no cumple los requisitos de seguridad.'
  }
  return message || fallback
}

async function currentUser(): Promise<User> {
  const supabase = getSupabase()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) throw new Error('Tu sesión ha caducado. Vuelve a iniciar sesión.')
  return data.user
}

export async function signIn(email: string, password: string, remember: boolean): Promise<User> {
  setRememberSession(remember)
  const supabase = getSupabase()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw new Error(readableError(error, 'No pudimos iniciar sesión.'))
  if (!data.user) throw new Error('No pudimos iniciar sesión.')
  return data.user
}

export async function signUp(input: SignUpInput): Promise<{ requiresVerification: boolean }> {
  const supabase = getSupabase()
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      data: {
        first_name: input.firstName.trim(),
        last_name: input.lastName.trim(),
      },
      emailRedirectTo: appUrl('/verify-email'),
    },
  })
  if (error) throw new Error(readableError(error, 'No pudimos crear tu cuenta.'))
  return { requiresVerification: !data.session }
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut()
  if (error) throw new Error(readableError(error, 'No pudimos cerrar la sesión.'))
}

export async function resetPassword(email: string): Promise<void> {
  const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: appUrl('/update-password'),
  })
  if (error) throw new Error(readableError(error, 'No pudimos enviarte el correo de recuperación.'))
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await getSupabase().auth.updateUser({ password })
  if (error) throw new Error(readableError(error, 'No pudimos actualizar tu contraseña.'))
}

export async function verifyEmail(tokenHash: string, type: 'email' | 'recovery' = 'email'): Promise<void> {
  const { error } = await getSupabase().auth.verifyOtp({ token_hash: tokenHash, type })
  if (error) throw new Error(readableError(error, 'El enlace de verificación no es válido o ha caducado.'))
}

export async function resendVerification(email: string): Promise<void> {
  const { error } = await getSupabase().auth.resend({ type: 'signup', email: email.trim() })
  if (error) throw new Error(readableError(error, 'No pudimos reenviar el correo de verificación.'))
}

/**
 * Lee SOLO la fila del usuario autenticado. El id se toma de auth.uid() en RLS;
 * el argumento del cliente nunca decide qué fila se devuelve.
 */
export async function getProfile(): Promise<Profile | null> {
  const user = await currentUser()
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()
  if (error) throw new Error(readableError(error, 'No pudimos cargar tu perfil.'))
  return (data as Profile | null) ?? null
}

export async function completeOnboarding(input: OnboardingInput): Promise<Profile> {
  const { data, error } = await getSupabase().rpc('complete_onboarding', {
    p_public_name: input.publicName,
    p_username: input.username,
    p_bio: input.bio,
    p_country: input.country,
    p_preferences: input.preferences,
    p_avatar_path: input.avatarPath,
  })
  if (error) throw new Error(readableError(error, 'No pudimos guardar tu configuración inicial.'))
  return data as Profile
}

export async function updateProfile(patch: Partial<Pick<Profile, 'public_name' | 'username' | 'bio' | 'country' | 'avatar_path' | 'preferences'>>): Promise<Profile> {
  const user = await currentUser()
  const { data, error } = await getSupabase()
    .from('profiles')
    .update(patch)
    .eq('id', user.id)
    .select('*')
    .single()
  if (error) throw new Error(readableError(error, 'No pudimos guardar los cambios.'))
  return data as Profile
}

export async function uploadAvatar(file: File): Promise<string> {
  const user = await currentUser()
  if (file.size > 2 * 1024 * 1024) throw new Error('La imagen debe pesar menos de 2 MB.')
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Usa una imagen JPG, PNG o WebP.')
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60)
  const path = `${user.id}/${Date.now()}-${safeName}`
  const { error } = await getSupabase().storage.from('avatars').upload(path, file, {
    upsert: true,
    contentType: file.type,
  })
  if (error) throw new Error(readableError(error, 'No pudimos subir la imagen.'))
  return path
}

export async function getAvatarUrl(path: string | null): Promise<string | null> {
  if (!path) return null
  const { data, error } = await getSupabase().storage.from('avatars').createSignedUrl(path, 3600)
  if (error) return null
  return data.signedUrl
}

export function sessionFromStorage(): Session | null {
  return null // La sesión se obtiene siempre con supabase.auth.getSession().
}
