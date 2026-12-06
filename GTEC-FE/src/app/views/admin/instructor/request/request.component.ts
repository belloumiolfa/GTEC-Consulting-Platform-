import { Component, inject } from '@angular/core'
import { InstructorRequests } from './data'
import { NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap'
import { CommonModule } from '@angular/common'
import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { AppDetailModalComponent } from './components/app-detail-modal/app-detail-modal.component'
import { Store } from '@ngrx/store'
import { RequestResponse } from '@/app/core/models/instructor.model'
import {
  loadInstructorRequests,
  toggleInstructorRequestStatus,
} from '@/app/store/Instructor/instructor.action'
import { selectInstructorRequests } from '@/app/store/Instructor/instructor.selector'
import { environment } from '@/environments/environment'
import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'

@Component({
  selector: 'app-request',
  standalone: true,
  imports: [NgbPaginationModule, CommonModule, SelectFormInputDirective],
  templateUrl: './request.component.html',
  styles: ``,
})
export class RequestComponent {
  requests$!: RequestResponse[]
  basicUrl = environment.uploadsBaseUrl

  public modalService = inject(NgbModal)

  openModal(requestId: number) {
    const modalRef = this.modalService.open(AppDetailModalComponent, {
      centered: true,
      size: 'lg',
    })

    ;(modalRef.componentInstance as AppDetailModalComponent).requestId =
      requestId
  }

  constructor(private store: Store) {
    // Because of the fake deadlines, I posted this controller here to be utilized in the showcase without login access.
    // I realize it's not best solution, but it's the necessity of blindly following the boss.
    this.store.dispatch(loadInstructorRequests())
  }

  ngOnInit(): void {
    this.store.select(selectInstructorRequests).subscribe((response) => {
      this.requests$ = response ?? []
    })
  }

  toggeleStatus(requestId: number, status: string) {
    const modalRef = this.modalService.open(ConfirmModalComponent)

    modalRef.result
      .then((result) => {
        if (result === true) {
          // User confirmed deletion
          this.store.dispatch(
            toggleInstructorRequestStatus({
              requestId: requestId,
              status: status,
            })
          )
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }
}
