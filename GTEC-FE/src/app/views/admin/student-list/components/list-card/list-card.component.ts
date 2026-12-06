import { CommonModule, DecimalPipe } from '@angular/common'
import { ChangeDetectorRef, Component, inject, Input } from '@angular/core'
import {
  NgbModal,
  NgbProgressbarModule,
  NgbTooltipModule,
} from '@ng-bootstrap/ng-bootstrap'
import Aos from 'aos'
import { Enrollement } from '@/app/core/models/student.model'
import { currency, environment } from '@/environments/environment'
import { StudentDetailsModalComponent } from '../student-details-modal/student-details-modal.component'
import { RouterModule } from '@angular/router'
import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { ToastrService } from 'ngx-toastr'

@Component({
  selector: 'list-card',
  standalone: true,
  imports: [NgbProgressbarModule, NgbTooltipModule, CommonModule, RouterModule],
  templateUrl: './list-card.component.html',
  styles: ``,
})
export class ListCardComponent {
  @Input() courseId!: number | undefined
  enrollements!: Enrollement[]
  public modalService = inject(NgbModal)
  basicUrl = environment.uploadsBaseUrl
  currency = currency

  constructor(
    private studentService: StudentService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef
  ) {}

  openModal(studentId: number) {
    const modalRef = this.modalService.open(StudentDetailsModalComponent, {
      centered: true,
      size: 'lg',
    })

    ;(modalRef.componentInstance as StudentDetailsModalComponent).studentId =
      studentId
  }

  ngOnInit(): void {
    Aos.init()
    if (this.courseId) {
      this.studentService
        .getEnrollmentsByCourse(this.courseId)
        .subscribe((result) => {
          this.enrollements = result.data
        })
    } else {
      this.studentService.getAllEnrollments().subscribe((result) => {
        this.enrollements = result.data
      })
    }
  }

  toggeleStatus(enrollement: Enrollement, status: string) {
    const modalRef = this.modalService.open(ConfirmModalComponent)

    modalRef.result
      .then((result) => {
        if (result === true) {
          //update student Status
          this.studentService
            .updateStatus(enrollement?.studentId!, enrollement.courseId, status)
            .subscribe({
              next: (res) => {
                this.enrollements = (this.enrollements ?? []).map((s) =>
                  s.studentId === enrollement?.studentId &&
                  s.courseId === enrollement?.courseId!
                    ? { ...s, enrollmentStatus: status }
                    : s
                )
                this.cdr.markForCheck()
                this.toastr.success(res.message || 'Status updated')
              },
            })
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }

  onDelete(id: number | undefined) {
    if (!id) return

    const modalRef = this.modalService.open(ConfirmModalComponent)

    modalRef.result
      .then((result) => {
        if (result === true) {
          this.studentService.deleteStudent(id).subscribe({
            next: (res) => {
              // ✅ remove the deleted student from the list in memory
              this.enrollements = (this.enrollements ?? []).filter(
                (s) => s.studentId !== id
              )

              this.toastr.success(res.message || 'Student deleted successfully')
            },
            error: (err) => {
              this.toastr.error(
                err.error?.message || 'Failed to delete student'
              )
            },
          })
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }
}
