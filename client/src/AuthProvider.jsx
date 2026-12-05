import { useState } from 'react'
import { AuthContext } from './authContext'

const AUTH_STORAGE_KEY = 'kefiru-auth'

function readStoredSession() {
  const savedSession = localStorage.getItem(AUTH_STORAGE_KEY)
  if (!savedSession) return { token: null, user: null }

  try {
    const parsed = JSON.parse(savedSession)
    if (
      typeof parsed.token !== 'string' ||
      !parsed.user ||
      typeof parsed.user.id !== 'string' ||
      typeof parsed.user.role !== 'string'
    ) {
      throw new TypeError('La sesión guardada no tiene un formato válido.')
    }
    return parsed
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) {
      console.error('No se pudo restaurar la sesión guardada.', error)
      localStorage.removeItem(AUTH_STORAGE_KEY)
      return { token: null, user: null }
    }
    throw error
  }
}

async function requestSession(path, credentials) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || 'No pudimos iniciar tu sesión.')
  }
  if (typeof result.token !== 'string' || !result.user) {
    throw new Error('El servidor devolvió una respuesta de sesión inválida.')
  }
  return { token: result.token, user: result.user }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)

  async function login(email, password) {
    const nextSession = await requestSession('/api/auth/login', { email, password })
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    return nextSession.user
  }

  async function register(name, email, password) {
    const nextSession = await requestSession('/api/auth/register', { name, email, password })
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    return nextSession.user
  }

  function logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setSession({ token: null, user: null })
  }

  return (
    <AuthContext.Provider value={{ ...session, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
