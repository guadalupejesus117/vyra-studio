import { describe, expect, it } from 'vitest'
import {
  validateEmail,
  validateNewPassword,
  validateOnboarding,
  validatePassword,
  validateRegistration,
} from '../app/src/lib/validation'

describe('validación de formularios', () => {
  it('acepta correos válidos y rechaza los inválidos', () => {
    expect(validateEmail('creadora@ejemplo.com')).toBeNull()
    expect(validateEmail('sin-arroba')).toContain('válido')
    expect(validateEmail('')).toContain('Escribe')
  })

  it('exige contraseña segura con todos los tipos de caracteres', () => {
    expect(validatePassword('Abcdef1!')).toContain('10 caracteres')
    expect(validatePassword('abcdefghij1!')).toContain('mayúscula')
    expect(validatePassword('ABCDEFGHIJ1!')).toContain('minúscula')
    expect(validatePassword('Abcdefghij!')).toContain('número')
    expect(validatePassword('Abcdefghij1')).toContain('símbolo')
    expect(validatePassword('Abcdefgh1!')).toBeNull()
  })

  it('detecta confirmación distinta y términos no aceptados', () => {
    const base = {
      firstName: 'Ana', lastName: 'López', email: 'ana@ejemplo.com',
      password: 'Abcdefgh1!', confirmPassword: 'Abcdefgh1!', acceptedTerms: true,
    }
    expect(validateRegistration(base)).toEqual({})
    expect(validateRegistration({ ...base, confirmPassword: 'OtraClave1!' }).confirmPassword).toBeTruthy()
    expect(validateRegistration({ ...base, acceptedTerms: false }).acceptedTerms).toBeTruthy()
  })

  it('valida el onboarding y el cambio de contraseña', () => {
    expect(validateOnboarding({ publicName: 'Ana', username: 'ana_crea', country: 'México' })).toEqual({})
    expect(validateOnboarding({ publicName: 'A', username: 'Ana', country: '' })).toHaveProperty('username')
    expect(validateNewPassword('Abcdefgh1!', 'Abcdefgh1!')).toEqual({})
    expect(validateNewPassword('Abcdefgh1!', 'distinta')).toHaveProperty('confirmPassword')
  })
})
