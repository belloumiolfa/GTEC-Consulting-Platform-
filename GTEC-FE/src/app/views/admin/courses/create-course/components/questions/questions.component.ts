import { Component, inject, Input, SimpleChanges } from '@angular/core'
import { AddQuestionComponent } from '../add-question/add-question.component'
import { QuestionResponse } from '@/app/core/models/course.model'
import { Observable } from 'rxjs'
import { Store } from '@ngrx/store'
import { selectCourseQuestions } from '@/app/store/course/course.selector'
import { CommonModule } from '@angular/common'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'
import { deleteQuestion } from '@/app/store/course/course.actions'

@Component({
  selector: 'app-questions',
  standalone: true,
  imports: [AddQuestionComponent, CommonModule],
  templateUrl: './questions.component.html',
  styleUrl: './questions.component.scss',
})
export class QuestionsComponent {
  @Input() courseId!: number | null
  private store = inject(Store)

  questions$!: Observable<QuestionResponse[] | undefined>
  constructor(private modalService: NgbModal) {}
  ngOnChanges(changes: SimpleChanges): void {
    if ('courseId' in changes) {
      const id = changes['courseId'].currentValue
      if (id !== null && id !== undefined) {
        this.questions$ = this.store.select(selectCourseQuestions)
      }
    }
  }
  onDelete(id: number | undefined) {
    if (!id) return

    const modalRef = this.modalService.open(ConfirmModalComponent)

    modalRef.result
      .then((result) => {
        if (result === true) {
          // User confirmed deletion
          this.store.dispatch(deleteQuestion({ questionId: id }))
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }
}
