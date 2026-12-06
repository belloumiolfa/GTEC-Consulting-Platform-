import { Component, inject } from '@angular/core'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'
import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { CartService } from '@/app/core/service/cart.service'
import { FullCartItem } from '@/app/components/cart-menu/cart-menu.component'
import { CartItemDto } from '@/app/core/models/cart.model'
import { selectCourseEntities } from '@/app/store/course/course.selector'
import { Observable, map, combineLatest, finalize } from 'rxjs'
import { Store } from '@ngrx/store'

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [FooterComponent, AppMenuComponent, RouterModule],
  templateUrl: './payment-success.component.html',
  styleUrl: './payment-success.component.scss',
})
export class PaymentSuccessComponent {
  private route = inject(ActivatedRoute)

  loading = false

  constructor(
    public cartService: CartService,
    private store: Store
  ) {}

  cartItems$: Observable<CartItemDto[]> = this.cartService.cart$.pipe(
    map((c) => c?.items ?? [])
  )

  fullCartItems$ = combineLatest([
    this.cartItems$,
    this.store.select(selectCourseEntities),
  ]).pipe(
    map(([items, courseEntities]) =>
      items.map(
        (item) =>
          ({
            ...item,
            course: courseEntities[(item as any).courseId ?? item.id],
          }) as FullCartItem
      )
    )
  )

  ngOnInit(): void {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id')
    console.log('✅ Payment success, session:', sessionId)

    this.loading = true

    this.cartService
      .refreshCart() // 👈 single call, global update
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => console.log('🛒 Cart refreshed after payment'),
        error: (err) => console.error('❌ Failed to reload cart', err),
      })
  }
}
