import { FullCartItem } from '@/app/components/cart-menu/cart-menu.component'
import { User } from '@/app/core/models/user.model'
import { CartService } from '@/app/core/service/cart.service'
import { PaymentServiceService } from '@/app/core/service/payment-service.service'
import { getUser } from '@/app/store/authentication/authentication.selector'
import { environment } from '@/environments/environment'
import { Component, EventEmitter, inject, Input, Output } from '@angular/core'
import { Router } from '@angular/router'
import { Store } from '@ngrx/store'
import { map, Subject, take, takeUntil } from 'rxjs'

@Component({
  selector: 'app-command-button',
  standalone: true,
  imports: [],
  templateUrl: './command-button.component.html',
  styleUrl: './command-button.component.scss',
})
export class CommandButtonComponent {
  private destroy$ = new Subject<void>()
  apiBaseUrl = environment.apiBaseUrl
  deletingIds = new Set<number>()

  @Input() text: String = ''
  @Input() buttonClass: String = ''
  @Input() fullCartItems: FullCartItem[] | null = []

  @Output() totalEvent = new EventEmitter<number>()

  discount = 0
  netAmount = 0

  user: User | null = null
  isLoggedIn = false

  private store = inject(Store)
  private router = inject(Router)
  cartService = inject(CartService)
  payment = inject(PaymentServiceService)

  getUrl(item: FullCartItem): string {
    const imageUrl = item.course?.mediaList?.[0]?.url
    return imageUrl
      ? environment.uploadsBaseUrl + imageUrl
      : 'assets/images/course/default.png'
  }
  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }
  ngOnInit(): void {
    // 🔐 Track logged user
    this.store
      .select(getUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((u) => {
        this.user = u
        this.isLoggedIn = !!u
      })
  }
  onCommande(): void {
    if (!this.isLoggedIn || !this.user?.id) {
      this.router.navigate(['/sign-in'], {
        queryParams: { returnUrl: this.router.url },
      })
      return
    }

    if (!this.fullCartItems || this.fullCartItems.length === 0) {
      console.warn('🛒 Cart is empty')
      return
    }

    const payload = {
      studentId: this.user.id,
      email: this.user.email,

      items: this.fullCartItems.map((item: FullCartItem) => ({
        courseId: item.course?.id,
        courseTitle: item.course?.courseData?.title,
        price: Math.max(
          ((item.course?.courseData?.price ?? 0) -
            (item.course?.courseData?.discount ?? 0)) *
            100,
          0
        ),

        imageUrl: this.getUrl(item),
        quantity: 1,
      })),
    }

    //console.log('✅ Stripe payload:', payload)

    this.payment.stripePayment(payload).subscribe({
      next: (res) => {
        window.location.href = res.url
      },
      error: (err) => {
        console.error('❌ Stripe error', err)
      },
    })
  }
}
