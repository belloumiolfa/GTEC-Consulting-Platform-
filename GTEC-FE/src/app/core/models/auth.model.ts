// auth.model.ts
export interface Credentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  confirmPassword: string
}
export interface ValidateData {
  id: number
  code: string
}
export interface AcceptData {
  userId: number
  adminId: number
}
export interface Success {
  message: string
  code: number
  entityId: number
}

export interface OAuthToken {
  accessToken: string
  refreshToken: string
}

export interface ResetLink {
  email: string
}

export interface NewPassword {
  password: string
  confirmPassword: string
  token: string
}
