import { Success } from '@/app/core/models/auth.model'
import { QuestionData, QuestionResponse } from '@/app/core/models/course.model'
import {
  clearCourseError,
  createQuestion,
  updateQuestion,
} from '@/app/store/course/course.actions'
import {
  selectCourseCreateSuccess,
  selectCourseError,
  selectCourseLoading,
} from '@/app/store/course/course.selector'
import { CommonModule } from '@angular/common'
import {
  Component,
  inject,
  Input,
  SimpleChanges,
  TemplateRef,
} from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { Store } from '@ngrx/store'
import { Observable, takeUntil } from 'rxjs'

@Component({
  selector: 'app-add-question',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],

  templateUrl: './add-question.component.html',
  styleUrl: './add-question.component.scss',
})
export class AddQuestionComponent {
  @Input() courseId?: number | null
  @Input() isEditMode: boolean = false
  @Input() question: QuestionResponse | undefined

  private fb = inject(UntypedFormBuilder)
  store = inject(Store)

  questionForm!: UntypedFormGroup
  loading$!: Observable<boolean>
  createSuccess$!: Observable<Success | null | undefined>
  submitted: boolean = false
  error$!: Observable<{ [key: string]: string } | null>

  public modalService = inject(NgbModal)
  openModal(content: TemplateRef<any>) {
    this.questionForm.reset()
    this.submitted = false
    this.modalService.open(content)
  }

  constructor() {
    this.questionForm = this.fb.group({
      content: ['', Validators.required],
      answer: ['', Validators.required],
    })
  }
  get form() {
    return this.questionForm.controls
  }

  ngOnInit() {
    this.loading$ = this.store.select(selectCourseLoading)
    this.error$ = this.store.select(selectCourseError)
    this.createSuccess$ = this.store.select(selectCourseCreateSuccess)

    this.questionForm.valueChanges
      .pipe(takeUntil(this.error$))
      .subscribe(() => {
        this.store.dispatch(clearCourseError())
      })
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['question'] && this.question !== null) {
      this.questionForm.patchValue({
        content: this.question?.content,
        answer: this.question?.answer,
      })
    }
  }

  onSave() {
    this.submitted = true

    if (this.questionForm.valid && this.courseId) {
      const questionData: QuestionData = this.questionForm.value
      if (this.isEditMode)
        this.store.dispatch(
          updateQuestion({ questionId: this.question?.id, questionData })
        )
      else
        this.store.dispatch(
          createQuestion({ courseId: this.courseId, questionData })
        )
    }

    this.createSuccess$.pipe().subscribe((success) => {
      if (success !== null) {
        // Reset form after dispatch
        this.questionForm.reset() // 🔄 Clear form
        this.submitted = false // ✅ Reset submission state

        // Optional: Mark form as pristine/untouched again
        this.questionForm.markAsPristine()
        this.questionForm.markAsUntouched()
      }
    })
  }
}
