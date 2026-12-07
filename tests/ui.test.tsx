import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../app/src/context/AuthContext', () => ({
  useAuth: () => ({
    session: null, profile: null, loading: false, configured: true,
    refreshProfile: vi.fn(), signOut: vi.fn(),
  }),
}))

const { authMock } = vi.hoisted(() => ({
  authMock: {
    signIn: vi.fn(),
    signUp: vi.fn(),
    resetPassword: vi.fn(),
    resendVerification: vi.fn(),
  },
}))

vi.mock('../app/src/lib/auth', () => authMock)

import { LoginPage } from '../app/src/pages/LoginPage'
import { RegisterPage } from '../app/src/pages/RegisterPage'

beforeEach(() => {
  vi.clearAllMocks()
  authMock.signIn.mockResolvedValue({ id: 'u1' })
  authMock.signUp.mockResolvedValue({ requiresVerification: true })
})

describe('pantallas de autenticación', () => {
  it('muestra error con un correo inválido', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><LoginPage /></MemoryRouter>)
    await user.type(screen.getByLabelText('Correo electrónico'), 'no-es-correo')
    await user.type(screen.getByLabelText('Contraseña'), 'Abcdefgh1!')
    await user.click(screen.getByRole('button', { name: /Entrar a VYRA/ }))
    expect((await screen.findAllByText('Escribe un correo electrónico válido.')).length).toBeGreaterThan(0)
    expect(authMock.signIn).not.toHaveBeenCalled()
  })

  it('permite mostrar y ocultar la contraseña', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><LoginPage /></MemoryRouter>)
    const input = screen.getByLabelText('Contraseña') as HTMLInputElement
    expect(input.type).toBe('password')
    await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(input.type).toBe('text')
    await user.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
    expect(input.type).toBe('password')
  })

  it('llama a signIn con credenciales válidas', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><LoginPage /></MemoryRouter>)
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@ejemplo.com')
    await user.type(screen.getByLabelText('Contraseña'), 'Abcdefgh1!')
    await user.click(screen.getByRole('button', { name: /Entrar a VYRA/ }))
    await waitFor(() => expect(authMock.signIn).toHaveBeenCalledWith('ana@ejemplo.com', 'Abcdefgh1!', true))
  })

  it('rechaza contraseñas que no coinciden en el registro', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><RegisterPage /></MemoryRouter>)
    await user.type(screen.getByLabelText('Nombre'), 'Ana')
    await user.type(screen.getByLabelText('Apellido'), 'López')
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@ejemplo.com')
    await user.type(screen.getByLabelText('Contraseña'), 'Abcdefgh1!')
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'OtraClave1!')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /Crear mi cuenta/ }))
    expect(await screen.findByText('Las contraseñas no coinciden.')).toBeInTheDocument()
    expect(authMock.signUp).not.toHaveBeenCalled()
  })

  it('registra con datos válidos y muestra confirmación por correo', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><RegisterPage /></MemoryRouter>)
    await user.type(screen.getByLabelText('Nombre'), 'Ana')
    await user.type(screen.getByLabelText('Apellido'), 'López')
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@ejemplo.com')
    await user.type(screen.getByLabelText('Contraseña'), 'Abcdefgh1!')
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'Abcdefgh1!')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /Crear mi cuenta/ }))
    await waitFor(() => expect(authMock.signUp).toHaveBeenCalledOnce())
    expect(await screen.findByText(/Revisa/)).toBeInTheDocument()
  })
})
