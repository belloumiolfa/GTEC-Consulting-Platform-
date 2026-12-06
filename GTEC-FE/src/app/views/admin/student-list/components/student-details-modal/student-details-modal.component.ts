import { StudentProfile } from '@/app/core/models/student.model'
import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, inject } from '@angular/core'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'

@Component({
  selector: 'app-student-details-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './student-details-modal.component.html',
  styleUrl: './student-details-modal.component.scss',
})
export class StudentDetailsModalComponent {
  activeModal = inject(NgbActiveModal)
  studentService = inject(StudentService)

  studentId!: number // this will be passed in when opening the modal
  student!: StudentProfile // or define a proper model interface
  basicUrl = environment.uploadsBaseUrl

  ngOnInit() {
    if (this.studentId) {
      this.studentService.getProfile(+this.studentId!).subscribe((result) => {
        this.student = result.data
      })
    }
  }
}
