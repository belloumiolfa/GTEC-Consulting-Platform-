import { languages } from '@/app/common/constants'
import { ChapterResponse, Course } from '@/app/core/models/course.model'
import { currency, environment, isFrench } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, inject, Input } from '@angular/core'
import { RouterModule } from '@angular/router'
import { AsignInstructorComponent } from '../../../list/compoents/asign-instructor/asign-instructor.component'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'

@Component({
  selector: 'detail-course-info',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './course-info.component.html',
  styles: ``,
})
export class CourseInfoComponent {
  currency = currency
  isFrench = isFrench
  modalService = inject(NgbModal)

  @Input() course: Course | null | undefined
  basicUrl = environment.uploadsBaseUrl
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

  totalLessons(chapters?: ChapterResponse[]): number {
    if (!chapters) return 0
    return chapters.reduce(
      (total, chapter) => total + (chapter.lessons?.length || 0),
      0
    )
  }

  courseImageUrl(course: Course | null | undefined): string | null {
    if (course?.mediaList?.length! > 0) {
      const imageMedia = course?.mediaList!.find((m) => m.type === 'image')
      return imageMedia ? this.basicUrl + imageMedia.url : null
    }
    return null
  }
  getLanguageLabels(codes: string[] | undefined): string[] {
    if (!codes) return []

    const labelKey = this.isFrench ? 'label_fr' : 'label_en'

    return codes.map((code) => {
      const lang = languages.find((l) => l.value === code)
      return lang![labelKey]
    })
  }
  openModal(courseId: number | undefined) {
    const modalRef = this.modalService.open(AsignInstructorComponent, {
      centered: true,
      size: 'lg',
    })

    ;(modalRef.componentInstance as AsignInstructorComponent).courseId =
      courseId
  }
}
