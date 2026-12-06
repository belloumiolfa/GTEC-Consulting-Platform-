import { Component, inject } from '@angular/core'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterModule,
} from '@angular/router'

@Component({
  selector: 'app-go-to-profile-moal',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './go-to-profile-moal.component.html',
  styleUrl: './go-to-profile-moal.component.scss',
})
export class GoToProfileMoalComponent {
  studentId!: number | undefined
  activeModal = inject(NgbActiveModal)

  constructor(private router: Router) {}
  onGoToProfile(id: number | undefined) {
    this.activeModal.dismiss()
    this.router.navigate(['/student/edit-profile/' + id], {
      queryParams: { returnUrl: this.router.url },
    })
  }
}
