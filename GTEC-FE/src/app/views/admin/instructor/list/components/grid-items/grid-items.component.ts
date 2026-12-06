import { CommonModule, DecimalPipe } from '@angular/common'
import { Component, Input } from '@angular/core'
import {
  NgbDropdownModule,
  NgbModal,
  NgbRatingModule,
  NgbTooltipModule,
} from '@ng-bootstrap/ng-bootstrap'
import { InstructorData } from '@/app/core/models/instructor.model'
import { environment } from '@/environments/environment'
import { Store } from '@ngrx/store'
import { toggleInstructorRequestStatus } from '@/app/store/Instructor/instructor.action'
import { RouterModule } from '@angular/router'
import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'

@Component({
  selector: 'grid-items',
  standalone: true,
  imports: [
    NgbRatingModule,
    DecimalPipe,
    NgbDropdownModule,
    NgbTooltipModule,
    CommonModule,
    RouterModule,
  ],
  templateUrl: './grid-items.component.html',
  styles: ``,
})
export class GridItemsComponent {
  basicUrl = environment.uploadsBaseUrl
  @Input() instructors!: InstructorData[] | null
  constructor(
    private store: Store,
    private modalService: NgbModal
  ) {}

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
