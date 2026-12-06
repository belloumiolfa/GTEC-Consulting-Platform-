import { Component, Input, SimpleChanges, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { LightgalleryModule } from 'lightgallery/angular'
import lgVideo from 'lightgallery/plugins/video'
import { Store } from '@ngrx/store'
import { Observable, of } from 'rxjs'
import { LessonResponse } from '@/app/core/models/course.model'
import { selectCourseChaptersLessons } from '@/app/store/course/course.selector'
import { AddTopicComponent } from '../add-topic/add-topic.component'
import { AddLectureComponent } from '../add-lecture/add-lecture.component'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'
import { deleteLesson } from '@/app/store/course/course.actions'

@Component({
  selector: 'app-lessons',
  standalone: true,
  imports: [
    CommonModule,
    LightgalleryModule,
    AddTopicComponent,
    AddLectureComponent,
  ],
  templateUrl: './lessons.component.html',
  styleUrl: './lessons.component.scss',
})
export class LessonsComponent {
  private store = inject(Store)

  settings = {
    counter: false,
    plugins: [lgVideo],
    selector: 'a',
    download: false,
  }

  @Input() chapterId: number | undefined

  lessons$?: Observable<LessonResponse[] | undefined>

  constructor(private modalService: NgbModal) {}

  ngOnChanges(changes: SimpleChanges): void {
    if ('chapterId' in changes) {
      const value = changes['chapterId'].currentValue
      if (value !== undefined) {
        this.lessons$ = this.store.select(selectCourseChaptersLessons(value))
      } else {
        this.lessons$ = of(undefined)
      }
    }
  }

  trackByLesson(index: number, lesson: LessonResponse) {
    return lesson.id
  }
  onDelete(id: number | undefined) {
    if (!id) return

    const modalRef = this.modalService.open(ConfirmModalComponent)

    modalRef.result
      .then((result) => {
        if (result === true) {
          // User confirmed deletion
          this.store.dispatch(
            deleteLesson({ lessonId: id, chapterId: this.chapterId })
          )
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }
}
