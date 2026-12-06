import {
  AcceptData,
  Credentials,
  NewPassword,
  OAuthToken,
  RegisterData,
  ResetLink,
  Success,
  ValidateData,
} from '@/app/core/models/auth.model'
import { User } from '@/app/core/models/user.model'
import { createAction, props } from '@ngrx/store'

// 1. Register action
export const register = createAction(
  '[Authentication] Register',
  props<RegisterData>()
)
export const registerSuccess = createAction(
  '[Authentication] Register Success',
  props<Success>()
)

// 2. Validate account
export const enable = createAction(
  '[Authentication] Validate Account',
  props<ValidateData>()
)
export const enableSuccess = createAction(
  '[Authentication] Validate Account Success',
  props<Success>()
)

// 3. Accept account
export const accept = createAction(
  '[Authentication] Accept Account',
  props<AcceptData>()
)
export const acceptSuccess = createAction(
  '[Authentication] Accept Account Success',
  props<Success>()
)

// 3. Resend verification code
export const resend = createAction(
  '[Authentication] Resend Verification Code',
  props<{ id: number }>()
)
export const resendSuccess = createAction(
  '[Authentication] Resend Verification Code Success',
  props<Success>()
)

// 4. login action
export const login = createAction(
  '[Authentication] Login',
  props<Credentials>()
)
export const loginSuccess = createAction(
  '[Authentication] Login Success',
  props<OAuthToken>()
)

// 4. google login action
export const google = createAction(
  '[Authentication] Google Login',
  props<{ token: string }>()
)
export const googleSuccess = createAction(
  '[Authentication] google Login Success',
  props<OAuthToken>()
)

// 5. facebook login action
export const facebook = createAction(
  '[Auth] Facebook Login',
  props<{ token: string }>()
)

export const facebookSuccess = createAction(
  '[Auth] Facebook Login Success',
  props<OAuthToken>()
)

// 6. forget Password action
export const forgetPassword = createAction(
  '[Authentication] Forget Password',
  props<ResetLink>()
)
export const forgetPasswordSuccess = createAction(
  '[Authentication] Forget Password Success',
  props<Success>()
)

// 7. forget Password action
export const resetPassword = createAction(
  '[Authentication] Reset Password',
  props<NewPassword>()
)
export const resetPasswordSuccess = createAction(
  '[Authentication] Reset Password Success',
  props<Success>()
)

// 8. logout action
export const logout = createAction('[Authentication] Logout')

export const logoutSuccess = createAction('[Authentication] Logout Success')

// 9. forget Password action
export const getCurrentUser = createAction(
  '[Authentication] Get Current User',
  props<{ id: number }>()
)
export const getCurrentUserSuccess = createAction(
  '[Authentication] Get Current User Success',
  props<{ result: User | null }>()
)

export const authFailure = createAction(
  '[Authentication] Add Error',
  props<{ error: { [key: string]: string } }>()
)
export const clearAuthError = createAction('[Authentication] Clear Error')
