import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  Input,
  SimpleChanges,
} from '@angular/core'
import { AddQuestionComponent } from '../add-question/add-question.component'
import { QuestionsComponent } from '../questions/questions.component'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { CommonModule } from '@angular/common'
import { select, Store } from '@ngrx/store'
import { Observable, takeUntil } from 'rxjs'
import { Success } from '@/app/core/models/auth.model'
import {
  selectCourseCreateSuccess,
  selectCourseError,
  selectCourseInfos,
  selectCourseLoading,
} from '@/app/store/course/course.selector'
import {
  clearCourseError,
  loadCourses,
  saveAdditionalInfo,
} from '@/app/store/course/course.actions'
import { CourseInfo } from '@/app/core/models/course.model'
import Choices from 'choices.js'
import { Router } from '@angular/router'

@Component({
  selector: 'course-additional-info',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    SelectFormInputDirective,
    AddQuestionComponent,
    QuestionsComponent,
  ],
  templateUrl: './additional-info.component.html',
  styles: ``,
})
export class AdditionalInfoComponent {
  @Input() courseId!: number | null

  private fb = inject(UntypedFormBuilder)
  store = inject(Store)

  courseInfoForm!: UntypedFormGroup
  loading$!: Observable<boolean>
  createSuccess$!: Observable<Success | null | undefined>
  submitted: boolean = false
  error$!: Observable<{ [key: string]: string } | null>
  keywords: any

  constructor(
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {
    this.courseInfoForm = this.fb.group({
      keywords: [[], Validators.required],
      msgToReview: ['', Validators.required],
    })
  }
  get form() {
    return this.courseInfoForm.controls
  }

  ngOnInit() {
    this.loading$ = this.store.select(selectCourseLoading)
    this.error$ = this.store.select(selectCourseError)
    this.createSuccess$ = this.store.select(selectCourseCreateSuccess)

    this.courseInfoForm.valueChanges
      .pipe(takeUntil(this.error$))
      .subscribe(() => {
        this.store.dispatch(clearCourseError())
      })
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['courseId'] && this.courseId !== null) {
      this.store.pipe(select(selectCourseInfos)).subscribe((data) => {
        if (data) {
          this.keywords = data.keywords
          this.courseInfoForm.patchValue({
            keywords: data.keywords ? [...data.keywords] : [],
            msgToReview: data.msgToReview,
          })
          this.cdr.detectChanges()
        }
      })
    }
  }

  onKeywordsChange = (value: string[] | string) => {
    this.courseInfoForm.get('keywords')?.setValue(value)
  }

  onSave() {
    this.submitted = true

    if (this.courseInfoForm.valid && this.courseId) {
      const formKeywords = this.courseInfoForm.get('keywords')?.value || []
      const savedKeywords = this.keywords || []

      const courseInfo: CourseInfo = {
        ...this.courseInfoForm.value,
        keywords: [...savedKeywords, ...formKeywords],
      }

      this.store.dispatch(
        saveAdditionalInfo({ courseId: this.courseId, courseInfo })
      )
    }

    this.createSuccess$.pipe().subscribe((success) => {
      if (success !== null) {
        // Reset form after dispatch
        this.courseInfoForm.reset() // 🔄 Clear form
        this.submitted = false // ✅ Reset submission state

        // Optional: Mark form as pristine/untouched again
        this.courseInfoForm.markAsPristine()
        this.courseInfoForm.markAsUntouched()
        // ✅ Redirect
      }
    })
    this.router.navigate(['/course-added'])
  }
}
