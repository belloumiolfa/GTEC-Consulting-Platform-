import { Component, Input } from '@angular/core'
import { CommonModule } from '@angular/common'
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap'
import { ChapterResponse } from '@/app/core/models/course.model'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'advance-course-curriculum',
  standalone: true,
  imports: [CommonModule, NgbCollapseModule, RouterModule],
  templateUrl: './course-curriculum.component.html',
  styles: ``,
})
export class CourseCurriculumComponent {
  isCollapsed = true

  @Input() access!: boolean | undefined
  @Input() chapters: ChapterResponse[] | undefined
}
