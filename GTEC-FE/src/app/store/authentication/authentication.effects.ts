import { inject, Inject, Injectable } from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import { Actions, createEffect, ofType } from '@ngrx/effects'
import { of } from 'rxjs'
import { catchError, exhaustMap, map, tap } from 'rxjs/operators'
import {
  accept,
  acceptSuccess,
  authFailure,
  enable,
  enableSuccess,
  facebook,
  facebookSuccess,
  forgetPassword,
  forgetPasswordSuccess,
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
  resend,
  resendSuccess,
  resetPassword,
  resetPasswordSuccess,
} from './authentication.actions'
import { AuthService } from '@/app/core/service/auth-service.service'
import {
  decodeToken,
  getRolesFromToken,
  isTokenValid,
} from '@/app/core/helpers/token.helper'
import {
  RegisterData,
  Success,
  ValidateData,
} from '@/app/core/models/auth.model'
import { ToastrService } from 'ngx-toastr'
import { Store } from '@ngrx/store'
import { SocialAuthService } from '@abacritt/angularx-social-login'

@Injectable()
export class AuthenticationEffects {
  private toastr = inject(ToastrService)

  constructor(
    @Inject(Actions) private actions$: Actions,
    private AuthenticationService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private store: Store,
    private socialAuthService: SocialAuthService
  ) {}

  redirectUserByRole(token: string) {
    if (!token || !isTokenValid(token)) {
      console.warn('Invalid or expired token, redirecting to sign-in.')
      this.router.navigateByUrl('/sign-in')
      return
    }

    const roles = getRolesFromToken(token)

    if (!roles) {
      console.warn('Role not found in token, redirecting to main.')
      this.router.navigateByUrl('/main')
      return
    }
    const roleRouteMap: Record<string, string> = {
      STUDENT: '/student/dashboard',
      SUPERADMIN: '/admin/dashboard',
      ADMIN: '/admin/dashboard',
    }

    // Prioritize roles
    const prioritizedRoles = ['SUPER_ADMIN', 'ADMIN', 'STUDENT']
    const matchedRole = prioritizedRoles.find((r) => roles.includes(r))

    const targetRoute = matchedRole ? roleRouteMap[matchedRole] : '/main'
    this.router.navigateByUrl(targetRoute)
  }

  // 1. Register
  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(register),
      exhaustMap((registerData: RegisterData) =>
        this.AuthenticationService.register(registerData).pipe(
          tap((success: Success) => {
            if (success) {
              const returnUrl =
                this.route.snapshot.queryParams['returnUrl'] ||
                '/validate-account/' + success.entityId
              this.router.navigateByUrl(returnUrl)
              this.toastr.success(success.message) // Show success message
            }
          }),
          map((success) => registerSuccess(success)),
          catchError((error) => of(authFailure({ error })))
        )
      )
    )
  )

  // 2. Enable User
  enable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(enable),
      exhaustMap((validateData: ValidateData) =>
        this.AuthenticationService.enableUser(validateData).pipe(
          tap((success: Success) => {
            if (success) {
              const returnUrl =
                this.route.snapshot.queryParams['returnUrl'] || '/sign-in'
              this.router.navigateByUrl(returnUrl)
              this.toastr.success(success.message) // Show success message
            }
          }),
          map((success) => enableSuccess(success)),
          catchError((error) => of(authFailure({ error })))
        )
      )
    )
  )

  // 3. Resend code
  resend$ = createEffect(() =>
    this.actions$.pipe(
      ofType(resend),
      exhaustMap(({ id }) =>
        this.AuthenticationService.resendCode(id).pipe(
          tap((success: Success) => {
            if (success) {
              this.toastr.success(success.message) // Show success message
            }
          }),
          map((success) => resendSuccess(success)),
          catchError((error) => of(authFailure({ error })))
        )
      )
    )
  )

  // 4. Accept User by Admin
  accept$ = createEffect(() =>
    this.actions$.pipe(
      ofType(accept),
      exhaustMap(({ userId, adminId }) =>
        this.AuthenticationService.acceptUser(userId, adminId).pipe(
          tap((success: Success) => {
            if (success) {
              this.toastr.success(success.message) // Show success message
            }
          }),
          map((success) => acceptSuccess(success)),
          catchError((error) => of(authFailure({ error })))
        )
      )
    )
  )

  // 5. Login
  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(login),
      exhaustMap((credentials) =>
        this.AuthenticationService.login(credentials).pipe(
          tap((oAuthToken) => {
            if (oAuthToken?.accessToken) {
              this.redirectUserByRole(oAuthToken.accessToken)
              this.store.dispatch(
                getCurrentUser({
                  id: Number(decodeToken(oAuthToken.accessToken)?.userId),
                })
              )
            }
          }),
          map((oAuthToken) => loginSuccess(oAuthToken)),
          catchError((errorResponse) => {
            const error = errorResponse
            return of(authFailure({ error }))
          })
        )
      )
    )
  )

  // 7. Login with Google
  google$ = createEffect(() =>
    this.actions$.pipe(
      ofType(google),
      exhaustMap(({ token }) =>
        this.AuthenticationService.googleLogin(token).pipe(
          tap((oAuthToken) => {
            if (oAuthToken?.accessToken) {
              this.redirectUserByRole(oAuthToken.accessToken)
              this.store.dispatch(
                getCurrentUser({
                  id: Number(decodeToken(oAuthToken.accessToken)?.userId),
                })
              )
            }
          }),
          map((oAuthToken) => googleSuccess(oAuthToken)),
          catchError((errorResponse) => {
            const error = errorResponse
            return of(authFailure({ error }))
          })
        )
      )
    )
  )

  // 8. Login with Facebook
  facebook$ = createEffect(() =>
    this.actions$.pipe(
      ofType(facebook),
      exhaustMap(({ token }) =>
        this.AuthenticationService.facebookLogin(token).pipe(
          tap((oAuthToken) => {
            if (oAuthToken?.accessToken) {
              this.redirectUserByRole(oAuthToken.accessToken)
              this.store.dispatch(
                getCurrentUser({
                  id: Number(decodeToken(oAuthToken.accessToken)?.userId),
                })
              )
            }
          }),
          map((oAuthToken) => facebookSuccess(oAuthToken)),
          catchError((errorResponse) => {
            const error = errorResponse
            return of(authFailure({ error }))
          })
        )
      )
    )
  )

  // 9. Forget Password
  forgetPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(forgetPassword),
      exhaustMap((email) =>
        this.AuthenticationService.forgetPassword(email).pipe(
          tap((success) => {
            this.toastr.success(success.message) // Show success message
          }),
          map((success) => forgetPasswordSuccess(success)),
          catchError((errorResponse) => {
            const error = errorResponse
            return of(authFailure({ error }))
          })
        )
      )
    )
  )

  // 10. Reset Password
  resetPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(resetPassword),
      exhaustMap((resetPassword) =>
        this.AuthenticationService.resetPassword(resetPassword).pipe(
          tap((success) => {
            this.toastr.success(success.message) // Show success message
          }),
          map((success) => resetPasswordSuccess(success)),
          catchError((errorResponse) => {
            const error = errorResponse
            return of(authFailure({ error }))
          })
        )
      )
    )
  )

  // 11. Logout
  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(logout),
      exhaustMap(() => {
        return this.AuthenticationService.logout().pipe(
          tap((success) => {
            if (success) {
              // 🔹 logout from Google provider too
              this.socialAuthService.signOut() // or signOut(true) to revoke
              this.router.navigate(['/sign-in'])
              this.router.navigate(['/sign-in'])
              //this.toastr.success(success.message) // Show success message
            }
          }),
          map(() => logoutSuccess()),
          catchError((errorResponse) => {
            const error = errorResponse
            return of(authFailure({ error }))
          })
        )
      })
    )
  )

  // 12. Logged in user
  currentUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(getCurrentUser),
      exhaustMap(({ id }) => {
        return this.AuthenticationService.getUserById(id).pipe(
          map((result) => getCurrentUserSuccess({ result })),
          catchError((errorResponse) => {
            const error = errorResponse
            return of(authFailure({ error }))
          })
        )
      })
    )
  )
}
