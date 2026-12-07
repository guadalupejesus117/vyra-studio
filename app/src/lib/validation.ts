export type FieldErrors = Record<string, string>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const USERNAME_RE = /^[a-z0-9_]{3,30}$/
const PASSWORD_MIN = 10

export function validateEmail(value: string): string | null {
  const email = value.trim()
  if (!email) return 'Escribe tu correo electrónico.'
  if (!EMAIL_RE.test(email)) return 'Escribe un correo electrónico válido.'
  return null
}

export function validatePassword(value: string): string | null {
  if (!value) return 'Escribe una contraseña.'
  if (value.length < PASSWORD_MIN) return `Debe tener al menos ${PASSWORD_MIN} caracteres.`
  if (!/[a-z]/.test(value)) return 'Debe incluir una letra minúscula.'
  if (!/[A-Z]/.test(value)) return 'Debe incluir una letra mayúscula.'
  if (!/\d/.test(value)) return 'Debe incluir un número.'
  if (!/[^A-Za-z0-9]/.test(value)) return 'Debe incluir un símbolo (por ejemplo !, @ o #).'
  return null
}

export function validateRegistration(input: {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  acceptedTerms: boolean
}): FieldErrors {
  const errors: FieldErrors = {}
  if (input.firstName.trim().length < 2) errors.firstName = 'Escribe tu nombre (mínimo 2 caracteres).'
  if (input.lastName.trim().length < 2) errors.lastName = 'Escribe tu apellido (mínimo 2 caracteres).'
  const emailError = validateEmail(input.email)
  if (emailError) errors.email = emailError
  const passwordError = validatePassword(input.password)
  if (passwordError) errors.password = passwordError
  if (!input.confirmPassword) errors.confirmPassword = 'Confirma tu contraseña.'
  else if (input.password !== input.confirmPassword) errors.confirmPassword = 'Las contraseñas no coinciden.'
  if (!input.acceptedTerms) errors.acceptedTerms = 'Debes aceptar los términos y la privacidad.'
  return errors
}

export function validateOnboarding(input: {
  publicName: string
  username: string
  country: string
}): FieldErrors {
  const errors: FieldErrors = {}
  if (input.publicName.trim().length < 2) errors.publicName = 'Escribe un nombre público de al menos 2 caracteres.'
  const username = input.username.trim()
  if (!USERNAME_RE.test(username)) {
    errors.username = 'Usa 3-30 caracteres: letras minúsculas, números y guion bajo.'
  }
  if (input.country.trim().length < 2) errors.country = 'Selecciona o escribe tu país.'
  return errors
}

export function validateNewPassword(password: string, confirm: string): FieldErrors {
  const errors: FieldErrors = {}
  const passwordError = validatePassword(password)
  if (passwordError) errors.password = passwordError
  if (password !== confirm) errors.confirmPassword = 'Las contraseñas no coinciden.'
  return errors
}
