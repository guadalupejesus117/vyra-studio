import { createElement, type ComponentType } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const { mockAuth } = vi.hoisted(() => ({ mockAuth: { value: {} as Record<string, unknown> } }))

vi.mock('../app/src/context/AuthContext', () => ({
  useAuth: () => mockAuth.value,
}))

import { RequireAuth, RequireProfile } from '../app/src/components/Guards'

function renderGuard(Guard: ComponentType) {
  return render(
    <MemoryRouter initialEntries={['/privado']}>
      <Routes>
        <Route element={createElement(Guard)}>
          <Route path="/privado" element={<div>CONTENIDO PRIVADO</div>} />
        </Route>
        <Route path="/login" element={<div>PANTALLA LOGIN</div>} />
        <Route path="/onboarding" element={<div>PANTALLA ONBOARDING</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('protección de rutas', () => {
  it('redirige al login si no hay sesión', () => {
    mockAuth.value = { session: null, loading: false, configured: true }
    renderGuard(RequireAuth)
    expect(screen.getByText('PANTALLA LOGIN')).toBeInTheDocument()
    expect(screen.queryByText('CONTENIDO PRIVADO')).not.toBeInTheDocument()
  })

  it('permite el paso con sesión válida', () => {
    mockAuth.value = { session: { access_token: 'x' }, loading: false, configured: true }
    renderGuard(RequireAuth)
    expect(screen.getByText('CONTENIDO PRIVADO')).toBeInTheDocument()
  })

  it('fuerza el onboarding si el perfil está incompleto', () => {
    mockAuth.value = {
      session: { access_token: 'x' }, loading: false, configured: true,
      profile: { onboarding_completed: false },
    }
    renderGuard(RequireProfile)
    expect(screen.getByText('PANTALLA ONBOARDING')).toBeInTheDocument()
  })

  it('permite el panel si el onboarding está completo', () => {
    mockAuth.value = {
      session: { access_token: 'x' }, loading: false, configured: true,
      profile: { onboarding_completed: true },
    }
    renderGuard(RequireProfile)
    expect(screen.getByText('CONTENIDO PRIVADO')).toBeInTheDocument()
  })
})
