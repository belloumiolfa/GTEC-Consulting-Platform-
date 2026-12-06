import { InstructorData } from '@/app/core/models/instructor.model'
import { Component, Input } from '@angular/core'

@Component({
  selector: 'single-info',
  standalone: true,
  imports: [],
  templateUrl: './info.component.html',
  styles: ``,
})
export class InfoComponent {
  @Input() instructor!: InstructorData | null | undefined
}
