import { categories, levels } from '@/app/common/constants'
import { Course } from '@/app/core/models/course.model'
import { User } from '@/app/core/models/user.model'
import { CartService } from '@/app/core/service/cart.service'
import {
  getisLoggedIn,
  getUser,
} from '@/app/store/authentication/authentication.selector'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, Input } from '@angular/core'
import { Router, RouterModule } from '@angular/router'
import { Store } from '@ngrx/store'
import { combineLatest, take } from 'rxjs'

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './course-card.component.html',
  styleUrl: './course-card.component.scss',
})
export class CourseCardComponent {
  @Input() item: any
  @Input() user!: User | null
  @Input() isEnrolled!: boolean

  baseUrl = environment.uploadsBaseUrl
  currency = environment.currency
  levels = levels
  categories = categories
  constructor(
    private store: Store,
    private cartService: CartService,
    private router: Router
  ) {
    combineLatest([
      this.store.select(getisLoggedIn).pipe(take(1)),
      this.store.select(getUser).pipe(take(1)),
    ]).subscribe(([isLoggedIn, user]) => {
      this.isLoggedIn = isLoggedIn
      this.user = user
    })
  }

  courseImageUrl(course: Course | null | undefined): string | null {
    if (course?.mediaList?.length! > 0) {
      const imageMedia = course?.mediaList!.find((m) => m.type === 'image')
      return imageMedia ? this.baseUrl + imageMedia.url : null
    }
    return null
  }

  getLevelColor(label: string | undefined): string {
    if (!label) return ''

    const level = this.levels.find(
      (l) =>
        l.label_en.toLowerCase() === label.toLowerCase() ||
        l.label_fr.toLowerCase() === label.toLowerCase()
    )

    return level?.color ?? ''
  }
  /*   getCategoryColorByLabel(label: string | undefined): any {
    if (!label) return 'text-bg-secondary'

    const category = this.categories.find(
      (c) =>
        c.label.en.toLowerCase() === label.toLowerCase() ||
        c.label.fr.toLowerCase() === label.toLowerCase()
    )
    console.log(category)

    return category
  }
 */
  isLoggedIn!: boolean

  addItemToCart(courseId: number | undefined) {
    if (!courseId) return

    if (!this.isLoggedIn) {
      // 🔒 User not logged in → redirect to sign in
      this.router.navigate(['/sign-in'], {
        queryParams: { redirect: this.router.url },
      })
      return
    }

    if (this.isLoggedIn && this.user?.id) {
      this.cartService.addCourseToCart(courseId).subscribe()
    } /* else {
      this.router.navigate(['/sign-in'], {
        queryParams: { returnUrl: this.router.url },
      })
    } */
  }
}
