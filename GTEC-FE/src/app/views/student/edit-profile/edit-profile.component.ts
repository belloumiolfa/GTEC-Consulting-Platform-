import { Component, inject, Input, signal } from '@angular/core'
import { ProfileDetailComponent } from './components/profile-detail/profile-detail.component'
import { UpdatePasswordComponent } from './components/update-password/update-password.component'
import { CommonModule } from '@angular/common'
import { StudentProfile, Success } from '@/app/core/models/student.model'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { getUser } from '@/app/store/authentication/authentication.selector'
import { ActivatedRoute } from '@angular/router'
import { Store } from '@ngrx/store'
import { of, map, filter, switchMap, catchError } from 'rxjs'
import { DeleteAccountComponent } from '../delete-account/delete-account.component'

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [
    ProfileDetailComponent,
    UpdatePasswordComponent,
    CommonModule,
    DeleteAccountComponent,
  ],
  templateUrl: './edit-profile.component.html',
  styles: ``,
})
export class EditProfileComponent {
  @Input() byAdmin!: boolean

  private route = inject(ActivatedRoute)
  private studentSvc = inject(StudentService)

  error = signal<string | null>(null)

  // Expose the loaded profile (StudentProfile) as an observable for the template
  profile$ = of(null as StudentProfile | null | undefined) // will be replaced in ngOnInit

  ngOnInit(): void {
    // Build the source of userId based on byAdmin
    const userId$ = this.route.paramMap.pipe(
      map((pm) => Number(pm.get('id'))),
      filter((id) => !Number.isNaN(id))
    )

    this.profile$ = userId$.pipe(
      switchMap((id) => this.studentSvc.getProfile(id)),
      map((res: Success<StudentProfile>) => res.data),
      catchError((err) => {
        this.error.set(err?.error?.message ?? 'Failed to load profile')
        return of(null)
      })
    )
  }
}
