import { FullCartItem } from '@/app/components/cart-menu/cart-menu.component'
import { CartItemDto } from '@/app/core/models/cart.model'
import { CartService } from '@/app/core/service/cart.service'
import { selectCourseEntities } from '@/app/store/course/course.selector'
import { environment } from '@/environments/environment'
import { Component, EventEmitter, Output, type OnInit } from '@angular/core'
import { NgbAlertModule } from '@ng-bootstrap/ng-bootstrap'
import { Store } from '@ngrx/store'
import { combineLatest, finalize, map, Observable } from 'rxjs'
import { AsyncPipe } from '@angular/common'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'cart-items',
  standalone: true,
  imports: [NgbAlertModule, AsyncPipe, RouterModule],
  templateUrl: './cart-items.component.html',
  styles: ``,
})
export class CartItemsComponent implements OnInit {
  deletingIds = new Set<number>()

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
  showAlert = true
  total = 0

  @Output() totalEvent = new EventEmitter<number>()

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

  ngOnInit(): void {
    this.cartItems$
      .pipe(
        map((items) =>
          items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
        )
      )
      .subscribe((total) => {
        this.total = total
        this.totalEvent.emit(total)
      })
  }
}
