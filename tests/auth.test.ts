import { beforeEach, describe, expect, it, vi } from 'vitest'

const { mockClient } = vi.hoisted(() => ({
  mockClient: {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      updateUser: vi.fn(),
      verifyOtp: vi.fn(),
      resend: vi.fn(),
      getUser: vi.fn(),
    },
    from: vi.fn(),
    rpc: vi.fn(),
    storage: { from: vi.fn() },
  },
}))

vi.mock('../app/src/lib/supabase', () => ({
  getSupabase: () => mockClient,
  setRememberSession: vi.fn(),
}))

import {
  completeOnboarding,
  getProfile,
  resetPassword,
  signIn,
  signOut,
  signUp,
} from '../app/src/lib/auth'

beforeEach(() => vi.clearAllMocks())

describe('servicio de autenticación', () => {
  it('inicia sesión con el correo recortado y propaga el usuario', async () => {
    const user = { id: 'u1', email: 'ana@ejemplo.com' }
    mockClient.auth.signInWithPassword.mockResolvedValue({ data: { user }, error: null })
    await expect(signIn('  ana@ejemplo.com ', 'Abcdefgh1!', true)).resolves.toBe(user)
    expect(mockClient.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'ana@ejemplo.com', password: 'Abcdefgh1!',
    })
  })

  it('traduce errores de credenciales y duplicados', async () => {
    mockClient.auth.signInWithPassword.mockResolvedValue({
      data: null, error: { message: 'Invalid login credentials' },
    })
    await expect(signIn('a@b.com', 'x', true)).rejects.toThrow('Correo o contraseña incorrectos.')

    mockClient.auth.signUp.mockResolvedValue({
      data: null, error: { message: 'User already registered' },
    })
    await expect(signUp({
      firstName: 'Ana', lastName: 'López', email: 'a@b.com', password: 'Abcdefgh1!',
    })).rejects.toThrow(/Ya existe una cuenta con ese correo/)
  })

  it('envía nombre y apellido como metadata y el redirect de verificación', async () => {
    mockClient.auth.signUp.mockResolvedValue({ data: { session: null }, error: null })
    const result = await signUp({
      firstName: 'Ana', lastName: 'López', email: 'a@b.com', password: 'Abcdefgh1!',
    })
    expect(result.requiresVerification).toBe(true)
    const call = mockClient.auth.signUp.mock.calls[0][0]
    expect(call.options.data).toEqual({ first_name: 'Ana', last_name: 'López' })
    expect(call.options.emailRedirectTo).toContain('#/verify-email')
  })

  it('nunca acepta un id de perfil desde el cliente', async () => {
    mockClient.auth.getUser.mockResolvedValue({
      data: { user: { id: 'sesion-real' } }, error: null,
    })
    const eq = vi.fn().mockReturnValue({
      maybeSingle: vi.fn().mockResolvedValue({ data: { id: 'sesion-real' }, error: null }),
    })
    const select = vi.fn().mockReturnValue({ eq })
    mockClient.from.mockReturnValue({ select })

    const profile = await getProfile()
    expect(profile?.id).toBe('sesion-real')
    expect(mockClient.from).toHaveBeenCalledWith('profiles')
    expect(eq).toHaveBeenCalledWith('id', 'sesion-real')
  })

  it('completa onboarding mediante RPC sin enviar id del usuario', async () => {
    mockClient.rpc.mockResolvedValue({ data: { id: 'sesion-real' }, error: null })
    await completeOnboarding({
      publicName: 'Ana', username: 'ana_crea', country: 'México',
      bio: null, preferences: { creator_tips: true }, avatarPath: null,
    })
    const [name, args] = mockClient.rpc.mock.calls[0]
    expect(name).toBe('complete_onboarding')
    expect(args).not.toHaveProperty('id')
    expect(args.p_public_name).toBe('Ana')
    expect(args.p_username).toBe('ana_crea')
  })

  it('usa redirect de recuperación y cierra sesión', async () => {
    mockClient.auth.resetPasswordForEmail.mockResolvedValue({ error: null })
    mockClient.auth.signOut.mockResolvedValue({ error: null })
    await resetPassword('ana@ejemplo.com')
    expect(mockClient.auth.resetPasswordForEmail.mock.calls[0][1].redirectTo).toContain('#/update-password')
    await signOut()
    expect(mockClient.auth.signOut).toHaveBeenCalledOnce()
  })
})
