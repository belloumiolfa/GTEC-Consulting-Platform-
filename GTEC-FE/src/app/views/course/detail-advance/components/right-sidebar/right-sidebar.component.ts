import { languages, levels } from '@/app/common/constants'
import { ChapterResponse, Course } from '@/app/core/models/course.model'
import {
  getisLoggedIn,
  getUser,
} from '@/app/store/authentication/authentication.selector'
import { enrollStudentInCourse } from '@/app/store/course/course.actions'
import { currency, environment, isFrench } from '@/environments/environment'
import { Component, input, Input, ModelSignal } from '@angular/core'
import { Router, RouterLink } from '@angular/router'
import {
  NgbDropdownModule,
  NgbModal,
  NgbRatingModule,
} from '@ng-bootstrap/ng-bootstrap'
import { Store } from '@ngrx/store'
import { combineLatest, Subject, take } from 'rxjs'
import { User } from '@/app/core/models/user.model'
import { CommonModule } from '@angular/common'
import { GoToProfileMoalComponent } from '../go-to-profile-moal/go-to-profile-moal.component'
import { CartService } from '@/app/core/service/cart.service'
import { StudentService } from '@/app/core/service/studednt-service.service'

@Component({
  selector: 'advance-right-sidebar',
  standalone: true,
  imports: [NgbDropdownModule, NgbRatingModule, CommonModule, RouterLink],
  templateUrl: './right-sidebar.component.html',
  styles: ``,
})
export class RightSidebarComponent {
  @Input() course?: Course | null | undefined

  currency = currency
  isFrench = isFrench
  basicUrl = environment.uploadsBaseUrl
  levels = levels
  isLoggedIn!: boolean
  user!: User | null

  constructor(
    private store: Store,
    private router: Router,
    private modalService: NgbModal,
    private studentService: StudentService,
    private cartService: CartService
  ) {
    combineLatest([
      this.store.select(getisLoggedIn).pipe(take(1)),
      this.store.select(getUser).pipe(take(1)),
    ]).subscribe(([isLoggedIn, user]) => {
      this.isLoggedIn = isLoggedIn
      this.user = user
    })
  }
  // Helpers (keep them in the component)
  private normalizeIds(xs: Array<number | string> | undefined): number[] {
    return Array.isArray(xs)
      ? xs.map((x) => Number(x)).filter((n) => Number.isFinite(n))
      : []
  }

  isEnrolled(
    course: Course | null | undefined,
    userId: number | undefined
  ): boolean {
    if (!userId) return false
    const students = this.normalizeIds(course?.courseData?.students as any)
    return students.includes(userId)
  }

  hasApplied(
    course: Course | null | undefined,
    userId: number | undefined
  ): boolean {
    if (!userId) return false

    // Option A: array of applicant IDs
    const applicantIds = this.normalizeIds(
      (course as any)?.courseData?.appliedStudents
    )
    if (applicantIds.includes(userId)) return true

    // Option B: array of application objects { studentId, status }
    const applications = (course as any)?.courseData?.applications as
      | { studentId: number | string; status?: string }[]
      | undefined

    return Array.isArray(applications)
      ? applications.some(
          (a) =>
            Number(a.studentId) === userId &&
            (!a.status ||
              ['PENDING', 'SUBMITTED', 'PROCESSING'].includes(
                a.status.toUpperCase()
              ))
        )
      : false
  }

  /** Show the Enroll button only if user is NOT enrolled and NOT applied */
  showEnrollButton(course: Course | null | undefined): boolean {
    // if you prefer to hide the button when not logged in, change the next line to: `if (!this.isLoggedIn || !this.user?.id) return false;`
    if (!this.user?.id) return true

    const enrolled = this.isEnrolled(course, this.user.id)
    const applied = this.hasApplied(course, this.user.id)

    return !(enrolled || applied)
  }

  totalLessons(chapters?: ChapterResponse[]): number {
    if (!chapters) return 0
    return chapters.reduce(
      (total, chapter) => total + (chapter.lessons?.length || 0),
      0
    )
  }

  calculateTotalDuration(chapters?: ChapterResponse[]): number {
    if (!chapters) return 0

    return chapters.reduce((courseTotal, chapter) => {
      const lessons = chapter.lessons || []
      const chapterDuration = lessons.reduce(
        (sum, lesson) => sum + (lesson.duration || 0),
        0
      )
      return courseTotal + chapterDuration
    }, 0)
  }

  /*  getDeadline(createdAt: any): string {
    if (!createdAt) return 'N/A'
    // 2months after creation
    const date = new Date(createdAt)
    const deadline = new Date(date.setMonth(date.getMonth() + 2))

    return deadline.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }) // e.g., "30 nov. 2021"
  } */

  getLanguageLabels(codes: string[] | undefined): string[] {
    if (!codes) return []

    const labelKey = this.isFrench ? 'label_fr' : 'label_en'

    return codes.map((code) => {
      const lang = languages.find((l) => l.value === code)
      return lang![labelKey]
    })
  }

  /** Call this on your "Reserve" button click */

  onReserve(courseId: number | undefined) {
    if (this.isLoggedIn && this.user?.id) {
      this.store.dispatch(
        enrollStudentInCourse({ studentId: this.user.id, courseId: courseId })
      )

      /* 
      if (this.user?.profileComplete) {
        this.store.dispatch(
          enrollStudentInCourse({ studentId: this.user.id, courseId: courseId })
        )
      } else {
        this.openModal(this.user.id)
      } 
      */

      // redirect to student/edit-profile
    } else {
      this.router.navigate(['/sign-in'], {
        queryParams: { returnUrl: this.router.url },
      })
    }
  }

  addItemToCart(courseId: number | undefined) {
    if (courseId == undefined) {
      return console.error('courseId is undefined')
    }
    if (this.isLoggedIn && this.user?.id) {
      this.cartService.addCourseToCart(courseId).subscribe()
    } /* else {
      this.router.navigate(['/sign-in'], {
        queryParams: { returnUrl: this.router.url },
      })
    } */
  }

  openModal(studentId: number | undefined) {
    const modalRef = this.modalService.open(GoToProfileMoalComponent, {
      centered: true,
      size: 'lg',
    })

    ;(modalRef.componentInstance as GoToProfileMoalComponent).studentId =
      studentId
  }

  getLevel(level: string | undefined): string | undefined {
    const selected = this.levels?.find((l) => l.value === level)
    if (!selected) return level
    return this.isFrench ? selected.label_fr : selected.label_en
  }
  favoriteIds: Set<number> = new Set<number>()
  /** Helper: is this course favorited? */
  isFavorite(courseId: number | null | undefined): boolean {
    return !!courseId && this.favoriteIds.has(courseId)
  }

  toggleFavorite(courseId: number | undefined): void {
    if (!this.user?.id || !courseId) return

    const currentlyFav = this.isFavorite(courseId)

    // Optimistic update
    if (currentlyFav) {
      this.favoriteIds.delete(courseId)
      this.studentService
        .removeCourseFromFavorites(this.user?.id, courseId)
        .subscribe({
          error: () => {
            // rollback on error
            this.favoriteIds.add(courseId)
          },
        })
    } else {
      this.favoriteIds.add(courseId)
      this.studentService
        .addCourseToFavorites(this.user?.id, courseId)
        .subscribe({
          error: () => {
            // rollback on error
            this.favoriteIds.delete(courseId)
          },
        })
    }
  }

  handleAddToCart(courseId?: number): void {
    if (!courseId) return

    if (!this.isLoggedIn) {
      // 🔒 User not logged in → redirect to sign in
      this.router.navigate(['/sign-in'], {
        queryParams: { redirect: this.router.url },
      })
      return
    }

    // ✅ User logged in → add to cart
    this.addItemToCart(courseId)
  }
  addToCartAndGo(courseId: number | undefined) {
    if (!courseId) return

    this.handleAddToCart(courseId)
    this.router.navigate(['/cart'])
  }
}
