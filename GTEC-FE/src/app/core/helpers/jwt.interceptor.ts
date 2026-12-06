import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { catchError, Observable, switchMap, throwError } from 'rxjs'
import { AuthService } from '../service/auth-service.service'
import { getRolesFromToken, isTokenValid } from './token.helper'

// This Angular HttpInterceptor (JwtInterceptor) is designed to automatically attach a JWT access token to outgoing requests
// and handle token expiration by attempting a token refresh when a 401 Unauthorized error occurs.
/*@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const authService = inject(AuthService)
    const token = authService.session

    const isRefreshingRequest = request.url.includes('/auth/refresh')

    // Add Authorization header if token exists and not a refresh request
    if (token && !isRefreshingRequest) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // If token is expired or unauthorized
        if (error.status === 401 && !isRefreshingRequest) {
          // Attempt to refresh token
          return authService.refreshToken().pipe(
            switchMap((newTokens) => {
              const newAccessToken = newTokens?.accessToken

              if (!newAccessToken || !isTokenValid(newAccessToken)) {
                authService.logout()
                return throwError(() => new Error('Token refresh failed'))
              }

              // Save new token and retry original request
              authService.saveSession(newAccessToken)

              const retryRequest = request.clone({
                setHeaders: {
                  Authorization: `Bearer ${newAccessToken}`,
                },
              })

              return next.handle(retryRequest)
            }),
            catchError((refreshError) => {
              // Refresh failed → logout user
              authService.logout()
              return throwError(() => refreshError)
            })
          )
        }

        // Any other error
        return throwError(() => error)
      })
    )
  }
}
*/

/* @Injectable()
export class JwtInterceptor implements HttpInterceptor {
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const authService = inject(AuthService)
    const token = authService.session

    // Skip adding token to refreshToken requests
    if (!request.url.includes('/auth/refresh') && token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Token expired or unauthorized, try refreshing
          return authService.refreshToken().pipe(
            switchMap((newTokens) => {
              const newAccessToken = newTokens.accessToken

              // ✅ Validate the new token
              if (!newAccessToken || !isTokenValid(newAccessToken)) {
                authService.logout()
                return throwError(() => new Error('Invalid or expired token'))
              }

              // ✅ Check for role in new token
              const role = getRolesFromToken(newAccessToken)
              if (!role) {
                authService.logout()
                return throwError(() => new Error('No role in token'))
              }

              // ✅ Save the new token
              authService.saveSession(newAccessToken)

              const clonedRequest = request.clone({
                setHeaders: {
                  Authorization: `Bearer ${newAccessToken}`,
                },
              })

              return next.handle(clonedRequest)
            }),
            catchError((refreshError) => {
              authService.logout()
              return throwError(() => refreshError)
            })
          )
        }

        return throwError(() => error)
      })
    )
  }
}
 */

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const authService = inject(AuthService)
    const token = authService.session

    const isRefreshingRequest = req.url.includes('/refresh-token')

    let request = req
    if (!isRefreshingRequest && token) {
      request = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      })
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && !isRefreshingRequest) {
          // try refresh
          return authService.refreshToken().pipe(
            switchMap((tokens) => {
              const newAccessToken = tokens?.accessToken
              if (!newAccessToken || !isTokenValid(newAccessToken)) {
                authService.logout()
                return throwError(() => new Error('Invalid or expired token'))
              }

              const roles = getRolesFromToken(newAccessToken)
              if (!roles || roles.length === 0) {
                authService.logout()
                return throwError(() => new Error('No role in token'))
              }

              authService.saveSession(newAccessToken)

              const retried = req.clone({
                setHeaders: { Authorization: `Bearer ${newAccessToken}` },
              })
              return next.handle(retried)
            }),
            catchError((err) => {
              authService.logout().subscribe() // optional subscribe
              return throwError(() => err)
            })
          )
        }

        return throwError(() => error)
      })
    )
  }
}
