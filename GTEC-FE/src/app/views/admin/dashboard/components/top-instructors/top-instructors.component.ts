import { Component, Input } from '@angular/core'
import { InstructorsList } from '../../data'
import { RouterLink, RouterModule } from '@angular/router'
import { TopInstructor } from '@/app/core/models/stratistic.model'
import { CommonModule } from '@angular/common'
import { environment } from '@/environments/environment'

@Component({
  selector: 'admin-dashboard-top-instructors',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './top-instructors.component.html',
  styles: ``,
})
export class TopInstructorsComponent {
  @Input({ required: true }) instructors!: TopInstructor[] | undefined
  basicUrl: any = environment.uploadsBaseUrl
}
