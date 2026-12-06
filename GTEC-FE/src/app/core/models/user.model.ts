// user.model.ts
export interface UserData {
  id: string
  avatar?: string
  email: string
  username: string
  firstName: string
  lastName: string
  role: string
  token: string
}

export interface ProfileData {
  firstName: string
  lastName: string
  username: string
  email: string
  telephone?: string
  description?: string
  education: string[]
}

export type User = {
  id?: number
  photo?: string
  email?: string
  firstName?: string
  lastName?: string
  roles?: string[]
  profileComplete?: boolean
}
export type Passwords = {
  oldPassword: string
  newPassword: string
  confirmNewPassword: string
}
