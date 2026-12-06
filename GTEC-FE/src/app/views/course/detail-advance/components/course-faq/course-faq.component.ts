import { Component, Input } from '@angular/core'
import { CommonModule } from '@angular/common'
import { QuestionResponse } from '@/app/core/models/course.model'

@Component({
  selector: 'advance-course-faq',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './course-faq.component.html',
  styles: ``,
})
export class CourseFAQComponent {
  @Input() questions: QuestionResponse[] | undefined
}
