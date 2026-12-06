import { jwtDecode } from 'jwt-decode'

export interface DecodedToken {
  sub?: string
  userId?: string
  email?: string
  exp?: number
  [key: string]: any
}

export function decodeToken(token: string): DecodedToken | null {
  if (!token) return null
  try {
    return jwtDecode<DecodedToken>(token)
  } catch (err) {
    console.error('Invalid token:', err)
    return null
  }
}

export function getUserIdFromToken(token: string): string | null {
  const decoded = decodeToken(token)
  // return decoded?.sub ||
  return decoded?.userId || null
}
export function getRolesFromToken(token: string): string[] {
  const decoded = decodeToken(token)
  const roles = decoded?.['role']

  if (!roles) return []

  return Array.isArray(roles) ? roles : [roles.toLowerCase()]
}

export function getEmailFromToken(token: string): string | null {
  const decoded = decodeToken(token)
  return decoded?.email || null
}

export function isTokenValid(token: string): boolean {
  const decoded = decodeToken(token)
  if (!decoded?.exp) return false
  const now = Math.floor(Date.now() / 1000)
  return decoded.exp > now
}
