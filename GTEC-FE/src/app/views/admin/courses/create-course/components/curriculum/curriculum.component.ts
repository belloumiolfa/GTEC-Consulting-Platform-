import { Component, inject, Input } from '@angular/core'
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap'
import type Stepper from 'bs-stepper'
import { AddLectureComponent } from '../add-lecture/add-lecture.component'
import { Store } from '@ngrx/store'
import { ChapterResponse } from '@/app/core/models/course.model'
import { Observable } from 'rxjs'
import { CommonModule } from '@angular/common'
import { ActivatedRoute } from '@angular/router'
import { LightgalleryModule } from 'lightgallery/angular'
import { LessonsComponent } from '../lessons/lessons.component'
import { selectCourseChapters } from '@/app/store/course/course.selector'

@Component({
  selector: 'course-curriculum',
  standalone: true,
  imports: [
    NgbAccordionModule,
    AddLectureComponent,
    CommonModule,
    LightgalleryModule,
    LessonsComponent,
  ],
  templateUrl: './curriculum.component.html',
  styles: ``,
})
export class CurriculumComponent {
  @Input() stepperInstance?: Stepper
  @Input() courseId!: number | null

  store = inject(Store)

  chapters$: Observable<ChapterResponse[] | undefined> =
    this.store.select(selectCourseChapters)

  removeTopic(arg0: any, arg1: any) {
    throw new Error('Method not implemented.')
  }
  trackByChapterId(index: number, chapter: ChapterResponse) {
    return chapter.id
  }
}
