import { RecentRequest } from '@/app/core/models/stratistic.model'
import { credits } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, Input } from '@angular/core'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'admin-dashboard-support-request',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './support-request.component.html',
  styles: ``,
})
export class SupportRequestComponent {
  @Input({ required: true }) requests!: RecentRequest[] | undefined

  credits = credits
}
