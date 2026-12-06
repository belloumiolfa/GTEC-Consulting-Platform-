import { InstructorData } from '@/app/core/models/instructor.model'
import { CourseServiceService } from '@/app/core/service/course-service.service'
import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import {
  assignInstructorToCourse,
  loadAcceptedInstructors,
} from '@/app/store/Instructor/instructor.action'
import { selectAcceptedInstructors } from '@/app/store/Instructor/instructor.selector'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, inject } from '@angular/core'
import { RouterModule } from '@angular/router'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'
import { Store } from '@ngrx/store'
import { ToastrService } from 'ngx-toastr'
import { Observable } from 'rxjs'

@Component({
  selector: 'app-asign-instructor',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './asign-instructor.component.html',
  styleUrl: './asign-instructor.component.scss',
})
export class AsignInstructorComponent {
  courseId!: number | undefined
  activeModal = inject(NgbActiveModal)
  instructorService = inject(InstructorServiceService)
  basicUrl = environment.uploadsBaseUrl
  instructors$: Observable<InstructorData[]> = this.store.select(
    selectAcceptedInstructors
  )

  constructor(private store: Store) {
    this.store.dispatch(loadAcceptedInstructors())
  }

  selectedInstructorId: number | null = null
  saving = false

  onSelect(item: InstructorData | null | undefined) {
    if (!item?.id) return
    this.selectedInstructorId = item.id

    console.log(this.selectedInstructorId)
  }

  clearSelection() {
    this.selectedInstructorId = null
  }

  onSave() {
    if (!this.courseId || !this.selectedInstructorId) return
    this.saving = true
    console.log(this.courseId, this.selectedInstructorId)
    // asign service

    this.store.dispatch(
      assignInstructorToCourse({
        instructorId: this.selectedInstructorId,
        courseId: this.courseId,
      })
    )
  }
}
