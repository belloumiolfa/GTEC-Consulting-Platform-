import { Component, inject, Input, type TemplateRef } from '@angular/core'
import {
  NgbAccordionModule,
  NgbCollapseModule,
  NgbModal,
} from '@ng-bootstrap/ng-bootstrap'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { Course } from '@/app/core/models/course.model'

@Component({
  selector: 'video-course-content',
  standalone: true,
  imports: [NgbAccordionModule, NgbCollapseModule, CommonModule, RouterLink],
  templateUrl: './course-content.component.html',
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class CourseContentComponent {
  @Input() course!: Course | null | undefined
  public modalService = inject(NgbModal)

  openModal(content: TemplateRef<any>) {
    this.modalService.open(content)
  }
  onComplete(id: number) {
    console.log('finish lesson', id)
  }
}
