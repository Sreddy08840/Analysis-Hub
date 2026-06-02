export type FieldErrors = Record<string, string>

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim()
  if (!trimmed) return 'Email is required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Enter a valid email address'
  return undefined
}

export function validatePassword(password: string): string | undefined {
  if (!password) return 'Password is required'
  if (password.length < 8) return 'Password must be at least 8 characters'
  if (password.length > 128) return 'Password must be at most 128 characters'
  return undefined
}

export function validateName(name: string): string | undefined {
  const trimmed = name.trim()
  if (!trimmed) return 'Name is required'
  if (trimmed.length < 2) return 'Name must be at least 2 characters'
  if (trimmed.length > 80) return 'Name must be at most 80 characters'
  return undefined
}

export function validateLoginForm(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  const emailErr = validateEmail(email)
  const passwordErr = validatePassword(password)
  if (emailErr) errors.email = emailErr
  if (passwordErr) errors.password = passwordErr
  return errors
}

export function validateRegisterForm(
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
): FieldErrors {
  const errors: FieldErrors = {}
  const nameErr = validateName(name)
  const emailErr = validateEmail(email)
  const passwordErr = validatePassword(password)
  if (nameErr) errors.name = nameErr
  if (emailErr) errors.email = emailErr
  if (passwordErr) errors.password = passwordErr
  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password'
  else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match'
  return errors
}

export function validateProfileForm(name: string): FieldErrors {
  const errors: FieldErrors = {}
  const nameErr = validateName(name)
  if (nameErr) errors.name = nameErr
  return errors
}
