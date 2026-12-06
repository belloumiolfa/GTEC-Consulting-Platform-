import { createReducer, on } from '@ngrx/store'
import {
  authFailure,
  clearAuthError,
  enable,
  enableSuccess,
  getCurrentUser,
  getCurrentUserSuccess,
  google,
  googleSuccess,
  login,
  loginSuccess,
  logout,
  logoutSuccess,
  register,
  registerSuccess,
} from './authentication.actions'
import { User } from '@/app/core/models/user.model'

// Define the AuthenticationState type
export type AuthenticationState = {
  isLoggedIn: boolean
  user: User | null
  loading: boolean
  error: { [key: string]: string } | null
}

// Initial state of the authentication feature
const initialState: AuthenticationState = {
  isLoggedIn: false,
  user: null,
  loading: false,
  error: null,
}

export const authenticationReducer = createReducer(
  initialState,

  // =========================================================================== Register Actions ===========================================================================
  // Action: register
  // Description: Starts the registration process, sets loading to true, and clears any existing errors.
  on(register, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  // Action: registerSuccess
  // Description: After successful registration, stops loading, sets isLoggedIn to false (since registration doesn't auto-login), and clears any errors.
  on(registerSuccess, (state) => ({
    ...state,
    isLoggedIn: false,
    loading: false,
    error: null,
  })),

  // =========================================================================== Enable Actions ===========================================================================
  // Action: enable
  // Description: Starts the process of enabling the user account (e.g., email verification), sets loading to true, and clears any errors.
  on(enable, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  // Action: enableSuccess
  // Description: After successfully enabling the account, stops loading.
  on(enableSuccess, (state) => ({
    ...state,
    loading: false,
  })),

  // =========================================================================== Login Actions ===========================================================================
  // Action: login
  // Description: Starts the login process, sets loading to true, and clears any errors.
  on(login, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  // Action: loginSuccess
  // Description: After a successful login, sets isLoggedIn to true, stores the user data, stops loading, and clears errors.
  on(loginSuccess, (state) => ({
    ...state,
    isLoggedIn: true,
    loading: false,
    error: null,
  })),

  // =========================================================================== Google Authentication Actions ===========================================================================
  // Action: google
  // Description: Starts the Google login process, sets loading to true, and clears any errors.
  on(google, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  // Action: googleSuccess
  // Description: After successful Google login, sets isLoggedIn to true, stores the user data, stops loading, and clears errors.
  on(googleSuccess, (state) => ({
    ...state,
    isLoggedIn: true,
    loading: false,
    error: null,
  })),

  // =========================================================================== Logout Actions ===========================================================================
  // Action: logout
  // Description: Logs the user out, clears the user data, and resets the state (sets user to null).
  on(logout, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(logoutSuccess, () => ({
    ...initialState,
  })),

  // =========================================================================== Get Current User Actions ===========================================================================
  // Action: getCurrentUser
  // Description:
  on(getCurrentUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  // Action: getCurrentUserSuccess
  // Description:
  on(getCurrentUserSuccess, (state, { result }) => ({
    ...state,
    isLoggedIn: true,
    loading: false,
    error: null,
    user: result,
  })),

  // =========================================================================== Error Handling Actions ===========================================================================
  // Action: authFailure
  // Description: Handles authentication failure, sets the error message in the state, and stops loading.
  on(authFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),

  // Action: clearAuthError
  // Description: Clears the authentication error from the state.
  on(clearAuthError, (state) => ({
    ...state,
    error: null,
  }))
)
