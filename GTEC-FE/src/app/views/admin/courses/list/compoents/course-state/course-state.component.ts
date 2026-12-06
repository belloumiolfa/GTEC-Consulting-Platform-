import { CourseStat } from '@/app/core/models/stratistic.model'
import { Component, Input } from '@angular/core'

@Component({
  selector: 'course-state',
  standalone: true,
  imports: [],
  templateUrl: './course-state.component.html',
  styles: ``,
})
export class CourseStateComponent {
  @Input() courseStat: CourseStat | undefined
}
