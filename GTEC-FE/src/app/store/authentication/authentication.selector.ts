import { createFeatureSelector, createSelector } from '@ngrx/store'
import { AuthenticationState } from './authentication.reducer'

export const authenticationState =
  createFeatureSelector<AuthenticationState>('authentication')

export const getUser = createSelector(
  authenticationState,
  (state: AuthenticationState) => state.user
)

export const getisLoggedIn = createSelector(
  authenticationState,
  (state: AuthenticationState) => state.isLoggedIn
)

export const getError = createSelector(
  authenticationState,
  (state: AuthenticationState) => state.error
)
export const selectAuthLoading = createSelector(
  authenticationState,
  (state: AuthenticationState) => state.loading
)
