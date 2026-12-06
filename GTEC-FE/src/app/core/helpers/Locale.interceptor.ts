import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'

@Injectable()
export class LocaleInterceptor implements HttpInterceptor {
  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const userLocale = localStorage.getItem('userLocale') || 'fr-FR'
    const url = new URL(req.url, window.location.origin)
    url.searchParams.set('lang', userLocale)

    const clonedReq = req.clone({ url: url.toString() })
    return next.handle(clonedReq)
  }
}
