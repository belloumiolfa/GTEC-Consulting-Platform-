import { InstructorData } from '@/app/core/models/instructor.model'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, Input, type OnInit } from '@angular/core'
import {
  NgbProgressbarModule,
  NgbRatingModule,
} from '@ng-bootstrap/ng-bootstrap'
import Aos from 'aos'

@Component({
  selector: 'single-left-sidebar',
  standalone: true,
  imports: [NgbRatingModule, NgbProgressbarModule, CommonModule],
  templateUrl: './left-sidebar.component.html',
  styles: ``,
})
export class LeftSidebarComponent implements OnInit {
  ngOnInit(): void {
    Aos.init()
  }
  basicUrl = environment.uploadsBaseUrl

  @Input() instructor!: InstructorData | null | undefined
}
