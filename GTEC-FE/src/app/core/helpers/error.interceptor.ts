import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable, throwError } from 'rxjs'
import { catchError } from 'rxjs/operators'
import { AuthenticationEffects } from '@/app/store/authentication/authentication.effects'
import { AuthService } from '../service/auth-service.service'
import { ToastrService } from 'ngx-toastr'

// api-error-bus.service.ts
import { BehaviorSubject } from 'rxjs'

export type FieldErrorMap = Record<string, string> | null

@Injectable({ providedIn: 'root' })
export class ApiErrorBusService {
  private _errors = new BehaviorSubject<FieldErrorMap>(null)
  readonly errors$: Observable<FieldErrorMap> = this._errors.asObservable()

  publish(errors: FieldErrorMap) {
    this._errors.next(errors)
  }

  clear() {
    this._errors.next(null)
  }
}
/********************************************************************************* */
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private toastr = inject(ToastrService)
  error$!: { [key: string]: string } | null

  constructor(
    public autheffect: AuthenticationEffects,
    private errorBus: ApiErrorBusService
  ) {}

  intercept(
    request: HttpRequest<Request>,
    next: HttpHandler
  ): Observable<HttpEvent<Event>> {
    const authenticationService = inject(AuthService)

    return next.handle(request).pipe(
      catchError((error) => {
        console.log(error)
        // --- try to extract field errors for forms ---
        const body = error?.error
        const fieldMap =
          (body?.errors && typeof body.errors === 'object' && body.errors) ||
          (body &&
          typeof body === 'object' &&
          !Array.isArray(body) &&
          !body.message
            ? body
            : null)

        if (error.status === 0) {
          // Network/server unreachable
          this.toastr.error('Le serveur est injoignable.', 'Erreur réseau')
        }

        if (error.status === 401 && authenticationService.isLoggedIn()) {
          // Unauthorized
          authenticationService.removeSession()
          this.toastr.warning(
            'Votre session a expiré. Veuillez vous reconnecter.',
            'Non autorisé'
          )
        }

        if (error.status === 403) {
          this.toastr.error(error.message, 'Erreur 403')
        }

        if (error.status === 404) {
          this.toastr.warning('Ressource introuvable.', 'Erreur 404')
        } else if (error.status === 400) {
          if (fieldMap) {
            // 👉 publish field-level errors for components to render inline
            this.errorBus.publish(fieldMap)
            // no toast spam here; let forms show inline messages
          } else if (typeof body === 'string') {
            this.toastr.error(body, 'Erreur de validation')
          } else {
            this.toastr.error(
              'Veuillez vérifier les erreurs du formulaire.',
              'Erreur'
            )
          }
        }

        if (error.status >= 500) {
          this.toastr.error(
            "Une erreur serveur interne est survenue. Veuillez réessayer plus tard ou contacter l'administrateur.",
            'Erreur serveur'
          )
        }

        return throwError(() => error.error || error)
      })
    )
  }
}
