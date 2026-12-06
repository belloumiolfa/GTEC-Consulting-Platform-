import { Component, Input } from '@angular/core'
import { NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap'
import { CommonModule } from '@angular/common'
import { Course } from '@/app/core/models/course.model'
import { RouterModule } from '@angular/router'
import { currency, environment } from '@/environments/environment'
import { Store } from '@ngrx/store'
import { deleteCourse, shwoCase } from '@/app/store/course/course.actions'
import { AsignInstructorComponent } from '../asign-instructor/asign-instructor.component'
import { ToastrService } from 'ngx-toastr'
import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'

@Component({
  selector: 'course-list',
  standalone: true,
  imports: [NgbPaginationModule, RouterModule, CommonModule],
  templateUrl: './course-list.component.html',
  styles: ``,
})
export class CourseListComponent {
  @Input() courses?: Course[] | []
  currency = currency
  baseUrl = environment.uploadsBaseUrl
  courseList = [
    { id: 1, title: 'Course 1' },
    { id: 2, title: 'Course 2' },
  ]

  constructor(
    private store: Store,
    private modalService: NgbModal,
    private toastr: ToastrService
  ) {}

  onAddCourse() {
    throw new Error('Method not implemented.')
  }

  courseImageUrl(course: Course | null | undefined): string | null {
    if (course?.mediaList?.length! > 0) {
      const imageMedia = course?.mediaList!.find((m) => m.type === 'image')
      return imageMedia ? this.baseUrl + imageMedia.url : null
    }
    return null
  }

  onDelete(id: number | undefined) {
    if (!id) return

    const modalRef = this.modalService.open(ConfirmModalComponent)

    modalRef.result
      .then((result) => {
        if (result === true) {
          // User confirmed deletion
          this.store.dispatch(deleteCourse({ courseId: id }))
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }

  onToggleFeatured(item: Course) {
    const courseId = item.id
    this.store.dispatch(shwoCase({ courseId }))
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
