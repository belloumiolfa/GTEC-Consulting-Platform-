import { CartData } from '@/app/common/cart'
import { FullCartItem } from '@/app/components/cart-menu/cart-menu.component'
import { CartItemDto } from '@/app/core/models/cart.model'
import { CartService } from '@/app/core/service/cart.service'
import { selectCourseEntities } from '@/app/store/course/course.selector'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  inject,
} from '@angular/core'
import { Store } from '@ngrx/store'
import {
  Observable,
  map,
  combineLatest,
  finalize,
  Subject,
  takeUntil,
  take,
} from 'rxjs'
import { Router, RouterLink } from '@angular/router'
import { enrollStudentInCourse } from '@/app/store/course/course.actions'
import { User } from '@/app/core/models/user.model'
import { getUser } from '@/app/store/authentication/authentication.selector'
import { StatisticServicecService } from '@/app/core/service/statistic-servicec.service'
import { PaymentServiceService } from '@/app/core/service/payment-service.service'
import { CommandButtonComponent } from '../command-button/command-button.component'

@Component({
  selector: 'checkout-order-summary',
  standalone: true,
  imports: [CommonModule, RouterLink, CommandButtonComponent],
  templateUrl: './order-summary.component.html',
  styles: ``,
})
export class OrderSummaryComponent implements OnInit {
  private destroy$ = new Subject<void>()
  apiBaseUrl = environment.apiBaseUrl
  deletingIds = new Set<number>()

  @Input() total = 0
  @Output() totalEvent = new EventEmitter<number>()

  discount = 0
  netAmount = 0

  user: User | null = null
  isLoggedIn = false

  private store = inject(Store)
  private router = inject(Router)
  cartService = inject(CartService)
  payment = inject(PaymentServiceService)

  // ---------------- CART STREAMS ----------------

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

  cartCounter$ = this.cartService.cart$.pipe(map((x) => x?.itemCount ?? 0))

  // ---------------- INIT ----------------

  ngOnInit(): void {
    // 🔐 Track logged user
    this.store
      .select(getUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((u) => {
        this.user = u
        this.isLoggedIn = !!u
      })

    // 💰 Calculate total
    this.cartItems$
      .pipe(
        map((items) =>
          items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((total) => {
        this.total = total
        this.netAmount = total - this.discount
        this.totalEvent.emit(total)
      })

    this.fullCartItems$.subscribe((data) => console.log(data))
  }

  // ---------------- HELPERS ----------------

  getUrl(item: FullCartItem): string {
    const imageUrl = item.course?.mediaList?.[0]?.url
    return imageUrl
      ? environment.uploadsBaseUrl + imageUrl
      : 'assets/images/course/default.png'
  }

  // ---------------- ACTIONS ----------------

  onDelete(cartItemId: number): void {
    if (this.deletingIds.has(cartItemId)) return

    this.deletingIds.add(cartItemId)
    this.cartService
      .deleteCartItem(cartItemId)
      .pipe(finalize(() => this.deletingIds.delete(cartItemId)))
      .subscribe({
        error: (err) => console.error('Failed to delete cart item', err),
      })
  }

  onCommande(): void {
    if (!this.isLoggedIn || !this.user?.id) {
      this.router.navigate(['/sign-in'], {
        queryParams: { returnUrl: this.router.url },
      })
      return
    }

    // 🛒 Récupérer TOUT le panier
    this.fullCartItems$.pipe(take(1)).subscribe((items) => {
      if (!items || items.length === 0) {
        console.warn('Cart is empty')
        return
      }

      const payload = {
        studentId: this.user?.id,
        email: this.user?.email,

        // ✅ ALL CART ITEMS
        items: items.map((item) => ({
          courseId: item.course?.id,
          courseTitle: item.course?.courseData?.title,
          price: item.course?.courseData?.price! * 100,
          imageUrl: this.getUrl(item),
          quantity: 1,
        })),
      }
      console.log('Stripe payload:', payload)
      /* {
    "studentId": 2,
    "email": "olfabelloumi9@gmail.com",
    "items": [
        {
            "courseId": 1,
            "courseTitle": "trainig web developement 1",
            "price": 320000,
            "imageUrl": "http://localhost:8081/uploads/media/courses/course1/bad0ecb5-7f8a-40fb-924d-9898c2531f02.jpg",
            "quantity": 1
        }
    ]
} */
      this.payment.stripePayment(payload).subscribe((res) => {
        window.location.href = res.url
      })
    })
  }

  /* onCommande(): void {
    // make it dynamic
    const payload = {
      studentId: this.user?.id,
      courseId: 1,
      courseTitle: 'course?.title',
      price: 100,
      email: this.user?.email,
    }

    this.payment.stripePayment(payload).subscribe((res) => {
      window.location.href = res.url
    })

    if (!this.isLoggedIn || !this.user?.id) {
      this.router.navigate(['/sign-in'], {
        queryParams: { returnUrl: this.router.url },
      })
      return
    }

     this.cartItems$.pipe(take(1)).subscribe((items) => {
      items.forEach((item) => {
        this.store.dispatch(
          enrollStudentInCourse({
            studentId: this.user?.id,
            courseId: item.courseId,
          })
        )
      })
    }) 
  } */

  onReserve(courseId?: number): void {
    if (!courseId) return

    if (!this.isLoggedIn || !this.user?.id) {
      this.router.navigate(['/sign-in'], {
        queryParams: { returnUrl: this.router.url },
      })
      return
    }

    this.store.dispatch(
      enrollStudentInCourse({
        studentId: this.user?.id,
        courseId,
      })
    )

    // optional: redirect after enrollment
    // this.router.navigate(['/student/my-courses'])
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }
}

/**
 
    console.log('-----------------', items, {
        id: 1,
        courseId: 1,
        courseTitle: 'trainig web developement 1',
        quantity: 1,
        unitPrice: 3200,
        course: {
          id: 1,
          courseData: {
            title: 'trainig web developement 1',
            shortDescription: 'description',
            category: 'Développement Full Stack',
            level: 'Débutant',
            languages: ['en'],
            featured: false,
            future: true,
            places: 20,
            price: 3200,
            discount: null,
            description: '<p>ddddddddddddddd</p>',
            instructor: null,
            startDate: '2026-02-02',
            courseType: 'COMPANY',
            students: [],
          },
          mediaList: [
            {
              id: 2,
              type: 'image',
              url: '/uploads/media/courses/course1/bad0ecb5-7f8a-40fb-924d-9898c2531f02.jpg',
              title: 'Course Image',
              createdAt: '2026-01-12T12:54:25.480+00:00',
              updatedAt: '2026-01-12T12:54:25.480+00:00',
            },
            {
              id: 3,
              type: 'video',
              url: '/uploads/media/courses/course1/5504b2f4-5bc7-47ad-88a4-85c279143b9e.mp4',
              title: 'Course Video',
              createdAt: '2026-01-12T12:54:25.514+00:00',
              updatedAt: '2026-01-12T12:54:25.514+00:00',
            },
          ],
          chapters: [
            {
              id: 1,
              code: 0,
              name: 'dddd',
              description: 'dddddddddddddddddd',
              orderNumber: 0,
              createdAt: null,
              updatedAt: null,
              message: null,
              lessons: [
                {
                  id: 1,
                  title: 'ddddddddddd',
                  content: 'dddddddddd',
                  duration: 4,
                  orderNumber: 0,
                  access: false,
                  media: {
                    id: 4,
                    type: 'link',
                    url: 'ddddddddddddd',
                    title: null,
                    createdAt: null,
                    updatedAt: null,
                  },
                  createdAt: null,
                  updatedAt: null,
                },
              ],
            },
          ],
          questions: [
            {
              id: 1,
              content: 'ddddddddddddddd',
              answer: 'dddddddddddddddddddddddddddddddddddddddddddd',
              createdAt: null,
              updatedAt: null,
            },
          ],
          courseInfos: {
            keywords: null,
            msgToReview: null,
          },
          createdAt: '2026-01-12 13:54:16.443',
          updatedAt: '2026-01-12 13:54:16.443',
        },
      })
 */
