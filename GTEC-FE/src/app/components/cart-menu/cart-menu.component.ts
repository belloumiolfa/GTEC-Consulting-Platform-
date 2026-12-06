import { Component, Input } from '@angular/core'
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap'
import { Router, RouterLink } from '@angular/router'
import { CartService } from '@/app/core/service/cart.service'
import { combineLatest, finalize, map, Observable, take } from 'rxjs'
import { AsyncPipe, CommonModule } from '@angular/common'
import { CartItemDto } from '@/app/core/models/cart.model'
import { Store } from '@ngrx/store'
import { selectCourseEntities } from '@/app/store/course/course.selector'
import { Course } from '@/app/core/models/course.model'
import { environment } from '@/environments/environment'
import { CommandButtonComponent } from '@/app/views/shop/checkout/components/command-button/command-button.component'

@Component({
  selector: 'app-cart-menu',
  standalone: true,
  imports: [
    NgbDropdownModule,
    RouterLink,
    AsyncPipe,
    CommonModule,
    CommandButtonComponent,
  ],
  templateUrl: './cart-menu.component.html',
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class CartMenuComponent {
  deletingIds = new Set<number>()
  @Input() total = 0

  @Input() btnClass!: string
  @Input() icon!: string
  @Input() badgeClass!: string

  //isCourseLoading: boolean = false

  constructor(
    public cartService: CartService,
    private store: Store,
    private router: Router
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
            // prefer item.courseId; fallback to item.id if your DTO uses that
            course: courseEntities[(item as any).courseId ?? item.id],
          }) as FullCartItem
      )
    )
  )

  cartCounter$ = this.cartService.cart$.pipe(map((x) => x?.itemCount ?? 0))

  getUrl(item: FullCartItem): string | undefined {
    var imageUrl = item.course?.mediaList?.[0]?.url
    return environment.uploadsBaseUrl + imageUrl
  }

  navigateBasedOnCart() {
    this.cartCounter$.pipe(take(1)).subscribe((count) => {
      if (count > 0) {
        this.router.navigate(['/cart'])
      } else {
        this.router.navigate(['/empty-cart'])
      }
    })
  }

  onDelete(cartItemId: number) {
    if (this.deletingIds.has(cartItemId)) return

    this.deletingIds.add(cartItemId)
    this.cartService
      .deleteCartItem(cartItemId)
      .pipe(finalize(() => this.deletingIds.delete(cartItemId)))
      .subscribe({
        next: (cart) => {
          // cartService already pushes new cart into cart$ (if implemented)
          // optionally show toast success
        },
        error: (err) => {
          // show error to user (snackbar/toast)
          console.error('Failed to delete cart item', err)
        },
      })
  }
}

export interface FullCartItem extends CartItemDto {
  course?: Course | undefined
}
