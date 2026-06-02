import type { User } from '../types/user'
import { http } from './http'

export type AuthResponse = { token: string; user: User }

export async function login(email: string, password: string) {
  return http<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password }),
  })
}

export async function register(name: string, email: string, password: string) {
  return http<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
  })
}

export async function logout(token: string) {
  return http<{ message: string }>('/api/auth/logout', {
    method: 'POST',
    token,
  })
}

export async function getMe(token: string) {
  return http<{ user: User }>('/api/auth/me', { token })
}

export async function updateProfile(token: string, name: string) {
  return http<{ user: User }>('/api/auth/profile', {
    method: 'PATCH',
    token,
    body: JSON.stringify({ name: name.trim() }),
  })
}
