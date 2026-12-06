import { Component, Input } from '@angular/core'
import { NoticeBoardList } from '../../data'
import { SimplebarAngularModule } from 'simplebar-angular'
import { NewInscription } from '@/app/core/models/stratistic.model'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'admin-dashboard-notice-board',
  standalone: true,
  imports: [CommonModule, SimplebarAngularModule, RouterModule],
  templateUrl: './notice-board.component.html',
  styles: ``,
})
export class NoticeBoardComponent {
  @Input({ required: true }) inscriptions!: NewInscription[] | undefined
}
