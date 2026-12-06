import { HttpClient, HttpParams } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { catchError, map, Observable, of, throwError } from 'rxjs'
import { CookieService } from 'ngx-cookie-service'

import {
  Credentials,
  NewPassword,
  OAuthToken,
  RegisterData,
  ResetLink,
  Success,
  ValidateData,
} from '../models/auth.model'
import { User } from '../models/user.model'
import { environment } from '@/environments/environment'
import { Course, Demand } from '../models/course.model'
import { Success as CourseSuccess } from '../models/course.model'
import {
  getEmailFromToken,
  getRolesFromToken,
  getUserIdFromToken,
} from '../helpers/token.helper'

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private baseUrl = environment.apiBaseUrl + '/auth'
  private refreshIntervalId: any = null

  user: User | null = null
  ACCESS_TOKEN_KEY = 'GTEC_CONSULTING_AUTH_SESSION_KEY'
  REFRESH_TOKEN_KEY = 'GTEC_CONSULTING_REFRESH_TOKEN'

  constructor(
    private http: HttpClient,
    private cookieService: CookieService
  ) {
    // When the service is created (after page reload),
    // rebuild the user from the access token stored in cookies
    this.initUserFromSession()
  }

  // Read token from cookie and rebuild this.user
  private initUserFromSession(): void {
    const token = this.cookieService.get(this.ACCESS_TOKEN_KEY)
    if (!token) {
      this.user = null
      return
    }

    const roles = getRolesFromToken(token)
    const userId = getUserIdFromToken(token)
    const email = getEmailFromToken(token)

    this.user = {
      id: userId ? Number(userId) : undefined,
      email: email ?? undefined,
      roles: roles,
    }

    // optional: restart auto refresh after reload
    this.startAutoRefresh()
  }

  // 1. Register user
  register(registerData: RegisterData): Observable<Success> {
    return this.http.post<Success>(`${this.baseUrl}/register`, registerData)
  }

  // 2. Enable User
  enableUser(validateData: ValidateData): Observable<Success> {
    return this.http.put<Success>(`${this.baseUrl}/validate`, validateData)
  }

  // 3. Resend Code
  resendCode(id: number): Observable<Success> {
    const params = new HttpParams().set('id', id)
    return this.http.put<Success>(`${this.baseUrl}/resend`, null, { params })
  }

  // 4. Accept User by Admin
  acceptUser(userId: number, adminId: number): Observable<Success> {
    const params = new HttpParams()
      .set('userId', userId.toString())
      .set('adminId', adminId.toString())
    return this.http.put<Success>(`${this.baseUrl}/accept`, null, { params })
  }

  // 5. Login (classic email/password)
  login(credentials: Credentials) {
    return this.http
      .post<OAuthToken>(`${this.baseUrl}/login`, credentials)
      .pipe(
        map((oAuthToken) => {
          if (oAuthToken?.accessToken && oAuthToken.refreshToken) {
            this.saveSession(oAuthToken.accessToken)
            this.saveRefreshToken(oAuthToken.refreshToken)
            this.startAutoRefresh()

            const roles = getRolesFromToken(oAuthToken.accessToken)
            const userId = getUserIdFromToken(oAuthToken.accessToken)
            const email = getEmailFromToken(oAuthToken.accessToken)

            console.log('Logged in user roles:', roles)
            this.user = {
              id: userId ? Number(userId) : undefined,
              email: email ?? undefined,
              roles: roles,
            }
          }
          return oAuthToken
        })
      )
  }

  isStudent(): boolean {
    return this.user?.roles?.includes('STUDENT') ?? false
  }

  // Typical web apps: access token 15 minutes, refresh periodically
  startAutoRefresh(intervalMs: number = 20 * 60 * 1000) {
    // Prevent multiple timers
    if (this.refreshIntervalId !== null) {
      clearInterval(this.refreshIntervalId)
    }

    this.refreshIntervalId = setInterval(() => {
      console.log('[AutoRefresh] Triggering token refresh')
      this.refreshToken().subscribe({
        next: () => {
          console.log('[AutoRefresh] Token refreshed successfully')
        },
        error: (err) => {
          console.error('[AutoRefresh] Refresh failed:', err)
          this.logout().subscribe() // force logout on refresh failure
        },
      })
    }, intervalMs)
  }

  stopAutoRefresh() {
    if (this.refreshIntervalId !== null) {
      clearInterval(this.refreshIntervalId)
      this.refreshIntervalId = null
      console.log('[AutoRefresh] Refresh timer stopped')
    }
  }

  // 6. Refresh token
  refreshToken() {
    const refreshToken = this.cookieService.get(this.REFRESH_TOKEN_KEY)
    if (!refreshToken) {
      // No refresh token: clear session and error out
      this.removeSession()
      this.stopAutoRefresh()
      this.user = null
      return throwError(() => new Error('No refresh token'))
    }

    return this.http
      .post<OAuthToken>(`${this.baseUrl}/refresh-token`, { refreshToken })
      .pipe(
        map((tokens) => {
          if (tokens.accessToken && tokens.refreshToken) {
            this.saveSession(tokens.accessToken)
            this.saveRefreshToken(tokens.refreshToken)

            // Optionally rebuild user from refreshed access token
            const roles = getRolesFromToken(tokens.accessToken)
            const userId = getUserIdFromToken(tokens.accessToken)
            const email = getEmailFromToken(tokens.accessToken)

            this.user = {
              id: userId ? Number(userId) : undefined,
              email: email ?? undefined,
              roles: roles,
            }
          }
          return tokens
        })
      )
  }

  // 7. Login with Google
  googleLogin(token: string) {
    return this.http.post<OAuthToken>(`${this.baseUrl}/google`, { token }).pipe(
      map((oAuthToken) => {
        if (oAuthToken?.accessToken && oAuthToken.refreshToken) {
          this.saveSession(oAuthToken.accessToken)
          this.saveRefreshToken(oAuthToken.refreshToken)
          this.startAutoRefresh()

          const roles = getRolesFromToken(oAuthToken.accessToken)
          const userId = getUserIdFromToken(oAuthToken.accessToken)
          const email = getEmailFromToken(oAuthToken.accessToken)

          this.user = {
            id: userId ? Number(userId) : undefined,
            email: email ?? undefined,
            roles: roles,
          }
        }
        return oAuthToken
      })
    )
  }

  // 7b. Login with Facebook
  facebookLogin(accessToken: string) {
    return this.http
      .post<OAuthToken>(`${this.baseUrl}/facebook`, {
        token: accessToken,
      })
      .pipe(
        map((oAuthToken) => {
          if (oAuthToken?.accessToken && oAuthToken.refreshToken) {
            this.saveSession(oAuthToken.accessToken)
            this.saveRefreshToken(oAuthToken.refreshToken)
            this.startAutoRefresh()

            const roles = getRolesFromToken(oAuthToken.accessToken)
            const userId = getUserIdFromToken(oAuthToken.accessToken)
            const email = getEmailFromToken(oAuthToken.accessToken)

            this.user = {
              id: userId ? Number(userId) : undefined,
              email: email ?? undefined,
              roles: roles,
            }
          }
          return oAuthToken
        })
      )
  }

  // 8. Forget Password
  forgetPassword(request: ResetLink): Observable<Success> {
    return this.http.post<Success>(
      `${this.baseUrl}/forget-password`,
      request,
      {}
    )
  }

  // 9. Reset Password
  resetPassword(resetPassword: NewPassword): Observable<Success> {
    return this.http.post<Success>(
      `${this.baseUrl}/reset-password`,
      resetPassword
    )
  }

  // 10. Logout
  logout(): Observable<Success> {
    const refreshToken = this.cookieService.get(this.REFRESH_TOKEN_KEY)

    // Clear local session immediately
    this.removeSession()
    this.removeRefreshToken()
    this.stopAutoRefresh()
    this.user = null

    if (!refreshToken) {
      return of({ message: 'Logged out locally' } as Success)
    }

    const params = new HttpParams().set('refreshToken', refreshToken)

    return this.http
      .post<Success>(`${this.baseUrl}/logout`, null, { params })
      .pipe(
        map((success) => success),
        catchError(() => {
          // ignore error but still clear session
          return of({ message: 'Logged out with error' } as Success)
        })
      )
  }

  // 11. Get logged in user by ID
  getUserById(id: number): Observable<User> {
    if (!Number.isFinite(id) || id <= 0) {
      return throwError(() => new Error('Invalid user ID'))
    }

    const params = new HttpParams().set('lang', 'fr-FR')
    return this.http.get<User>(`${this.baseUrl}/users/${id}`, { params })
  }

  getCourses(lang: string = 'fr-FR'): Observable<CourseSuccess<Course[]>> {
    const params = new HttpParams().set('lang', lang)
    return this.http.get<CourseSuccess<Course[]>>(`${this.baseUrl}/courses`, {
      params,
    })
  }

  getCourse(courseId: number): Observable<CourseSuccess<Course>> {
    return this.http.get<CourseSuccess<Course>>(
      `${this.baseUrl}/courses/${courseId}`
    )
  }

  // ask for course
  askForCourse(payload: Demand): Observable<Success> {
    return this.http.post<Success>(`${this.baseUrl}/demands`, payload, {})
  }

  get session(): string {
    return this.cookieService.get(this.ACCESS_TOKEN_KEY)
  }

  // ⬇⬇⬇ Cookies helpers ⬇⬇⬇

  saveSession(token: string): void {
    // 1-day, path '/'
    this.cookieService.set(this.ACCESS_TOKEN_KEY, token, 1, '/')
  }

  removeSession(): void {
    // Must use SAME path as set
    this.cookieService.delete(this.ACCESS_TOKEN_KEY, '/')
  }

  private saveRefreshToken(token: string): void {
    // Dev: no secure flag (http)
    // Prod: secure + strict on HTTPS
    if (environment.production) {
      this.cookieService.set(
        this.REFRESH_TOKEN_KEY,
        token,
        1,
        '/',
        '',
        true, // secure
        'Strict'
      )
    } else {
      this.cookieService.set(this.REFRESH_TOKEN_KEY, token, 1, '/')
    }
  }

  private removeRefreshToken(): void {
    this.cookieService.delete(this.REFRESH_TOKEN_KEY, '/')
  }

  isLoggedIn(): boolean {
    return !!this.cookieService.get(this.ACCESS_TOKEN_KEY)
  }
}
