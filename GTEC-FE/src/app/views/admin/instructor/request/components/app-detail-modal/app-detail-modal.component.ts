import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import { Component, inject } from '@angular/core'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'

@Component({
  selector: 'app-detail-modal',
  standalone: true,
  imports: [],
  templateUrl: './app-detail-modal.component.html',
  styleUrl: './app-detail-modal.component.scss',
})
export class AppDetailModalComponent {
  activeModal = inject(NgbActiveModal)
  instructorService = inject(InstructorServiceService)

  requestId!: number // this will be passed in when opening the modal
  requestDetail: any // or define a proper model interface

  ngOnInit() {
    if (this.requestId) {
      this.instructorService.getInstructorsById(this.requestId).subscribe({
        next: (data) => {
          console.log(data)
          this.requestDetail
          return (this.requestDetail = data.data)
        },
        error: (err) => console.error('Error loading request details', err),
      })
    }
  }
}
