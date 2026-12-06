import { User } from '@/app/core/models/user.model'
import { getUser } from '@/app/store/authentication/authentication.selector'
import { environment } from '@/environments/environment'
import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { Store } from '@ngrx/store'

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './student-profile.component.html',
  styles: ``,
})
export class StudentProfileComponent {
  user!: User | null
  basicUrl = environment.uploadsBaseUrl

  constructor(private store: Store) {
    store.select(getUser).subscribe((user) => {
      this.user = user
    })
  }
}
