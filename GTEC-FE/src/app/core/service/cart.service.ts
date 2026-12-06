import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { BehaviorSubject, Observable, Subscription, tap } from 'rxjs'
import { environment } from '@/environments/environment'
import { AddToCartRequest, CartDto } from '../models/cart.model'
import { AuthService } from './auth-service.service'

@Injectable({ providedIn: 'root' })
export class CartService {
  private base = `${environment.apiBaseUrl}/cart`

  private cartSubject = new BehaviorSubject<CartDto | null>(null)
  cart$ = this.cartSubject.asObservable()

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    if (this.authService.isLoggedIn()) {
      this.refreshCart().subscribe()
    }
  }

  /** 🔄 Reload cart from backend */
  refreshCart(): Observable<CartDto> {
    return this.http
      .get<CartDto>(this.base)
      .pipe(tap((cart) => this.cartSubject.next(cart)))
  }

  /** ➕ Add course */
  addCourseToCart(courseId: number) {
    return this.http
      .post<CartDto>(`${this.base}/add`, { courseId })
      .pipe(tap((cart) => this.cartSubject.next(cart)))
  }

  /** ❌ Remove item */
  deleteCartItem(cartItemId: number) {
    return this.http
      .delete<CartDto>(`${this.base}/delete/${cartItemId}`)
      .pipe(tap((cart) => this.cartSubject.next(cart)))
  }

  /** 🧹 Clear cart locally if needed */
  clearCart() {
    this.cartSubject.next({ items: [], itemCount: 0 } as unknown as CartDto)
  }
}
