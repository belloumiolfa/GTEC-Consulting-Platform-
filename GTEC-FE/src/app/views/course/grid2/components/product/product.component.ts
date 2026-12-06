import { ProductList } from '@/app/common/product'
import {
  getRolesFromToken,
  getUserIdFromToken,
} from '@/app/core/helpers/token.helper'
import { ChapterResponse, Course } from '@/app/core/models/course.model'
import { AuthService } from '@/app/core/service/auth-service.service'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, Input } from '@angular/core'
import { RouterModule } from '@angular/router'
import {
  NgbPaginationModule,
  NgbRatingModule,
} from '@ng-bootstrap/ng-bootstrap'
import Aos from 'aos'
import { CourseCardComponent } from '../../../course-card/course-card.component'

@Component({
  selector: 'grid2-product',
  standalone: true,
  imports: [
    NgbRatingModule,
    CommonModule,
    NgbPaginationModule,
    RouterModule,
    CourseCardComponent,
  ],
  templateUrl: './product.component.html',
  styles: ``,
})
export class ProductComponent {
  private baseUrl = environment.uploadsBaseUrl
  studentId!: number
  constructor(
    private studentService: StudentService,
    private authService: AuthService
  ) {}

  @Input() courses!: Course[] | undefined
  @Input() col!: string

  courseImageUrl(course: Course | null | undefined): string | null {
    if (course?.mediaList?.length! > 0) {
      const imageMedia = course?.mediaList!.find((m) => m.type === 'image')
      return imageMedia ? this.baseUrl + imageMedia.url : null
    }
    return null
  }

  calculateTotalDuration(chapters?: ChapterResponse[]): number {
    if (!chapters) return 0

    let totalDuration = 0 // in hours

    chapters.forEach((chapter) => {
      chapter.lessons?.forEach((lesson) => {
        if (lesson.duration && lesson.duration > 0) {
          totalDuration += lesson.duration
        } else {
          const hasVideo = lesson.media?.type === 'video'
          totalDuration += hasVideo ? 2 : 2 // default 2 hours if no duration
        }
      })
    })

    return totalDuration
  }
  favoriteIds: Set<number> = new Set<number>()

  ngOnInit(): void {
    Aos.init()

    const token = this.authService.session
    const role = getRolesFromToken(token)
    this.studentId = Number(getUserIdFromToken(token))
    if (role.includes('STUDENT'))
      this.studentService
        .listFavoriteCourses(this.studentId)
        .subscribe((res) => {
          const list = res?.data ?? []

          this.favoriteIds = new Set(
            list.map((x: any) => x.id).filter((id: number) => !!id)
          )
        })
  }
  /** Helper: is this course favorited? */
  isFavorite(courseId: number | null | undefined): boolean {
    return !!courseId && this.favoriteIds.has(courseId)
  }

  toggleFavorite(courseId: number | undefined): void {
    if (!this.studentId || !courseId) return

    if (!this.studentId || !courseId) return

    const currentlyFav = this.isFavorite(courseId)

    // Optimistic update
    if (currentlyFav) {
      this.favoriteIds.delete(courseId)
      this.studentService
        .removeCourseFromFavorites(this.studentId, courseId)
        .subscribe({
          error: () => {
            // rollback on error
            this.favoriteIds.add(courseId)
          },
        })
    } else {
      this.favoriteIds.add(courseId)
      this.studentService
        .addCourseToFavorites(this.studentId, courseId)
        .subscribe({
          error: () => {
            // rollback on error
            this.favoriteIds.delete(courseId)
          },
        })
    }
  }
}
