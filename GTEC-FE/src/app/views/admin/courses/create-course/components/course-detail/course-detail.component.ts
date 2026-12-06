import { categories, languages, levels } from '@/app/common/constants'
import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { Success } from '@/app/core/models/auth.model'
import { Course, CourseData } from '@/app/core/models/course.model'
import {
  clearCourseError,
  createCourse,
  updateCourse,
} from '@/app/store/course/course.actions'
import {
  selectCourse,
  selectCourseCreateSuccess,
  selectCourseError,
  selectCourseLoading,
} from '@/app/store/course/course.selector'
import { currency, environment, isFrench } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  SimpleChanges,
} from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import { QuillEditorComponent } from 'ngx-quill'
import { Observable, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'course-detail',
  standalone: true,
  imports: [
    QuillEditorComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SelectFormInputDirective,
  ],
  templateUrl: './course-detail.component.html',
  styles: ``,
})
export class CourseDetailComponent {
  @Input() courseId!: number | null

  course$!: Course | null
  years: number[] = Array.from(
    { length: 6 },
    (_, i) => new Date().getFullYear() + i
  )

  months = [
    { value: 1, label: 'Jan' },
    { value: 2, label: 'Feb' },
    { value: 3, label: 'Mar' },
    { value: 4, label: 'Apr' },
    { value: 5, label: 'May' },
    { value: 6, label: 'Jun' },
    { value: 7, label: 'Jul' },
    { value: 8, label: 'Aug' },
    { value: 9, label: 'Sep' },
    { value: 10, label: 'Oct' },
    { value: 11, label: 'Nov' },
    { value: 12, label: 'Dec' },
  ]

  public fb = inject(UntypedFormBuilder)
  store = inject(Store)
  editorModules = {
    toolbar: '#quilltoolbar',
  }

  categories = categories
  currency = environment.currency
  levels = levels
  isFrench = isFrench
  languages = languages

  courseDataForm!: UntypedFormGroup
  submitted: boolean = false
  loading$!: Observable<boolean>
  createSuccess$!: Observable<Success | null | undefined>
  error$!: Observable<{ [key: string]: string } | null>

  formSavedSuccessfully: boolean = false

  constructor(
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {
    this.courseDataForm = this.fb.group({
      title: ['', Validators.required],
      shortDescription: ['', Validators.required],
      category: ['', Validators.required],
      level: ['', Validators.required],
      languages: [[]],
      featured: [false],
      future: [true],
      price: [null, Validators.required],
      places: [null],
      discount: [null],
      discountActive: [false],
      description: [''],
      instructor: [1],

      courseType: ['PRIVATE', Validators.required], // 'PRIVATE' | 'COMPANY' (map to your backend enum)
      startDay: ['', Validators.required],
      startMonth: ['', Validators.required],
      startYear: ['', Validators.required],
    })
  }

  get form() {
    return this.courseDataForm.controls
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['courseId'] && this.courseId !== null) {
      this.store.pipe(select(selectCourse)).subscribe((data) => {
        this.course$ = data
        if (data?.courseData) {
          let startDay: number | '' = ''
          let startMonth: number | '' = ''
          let startYear: number | '' = ''

          if (data?.courseData.startDate) {
            const jsDate = new Date(data.courseData.startDate) // "2025-09-19"
            startYear = jsDate.getFullYear()
            startMonth = jsDate.getMonth() + 1 // months are 0-based
            startDay = jsDate.getDate()
          }

          this.courseDataForm.patchValue({
            title: data.courseData.title,
            shortDescription: data.courseData.shortDescription,
            level: data.courseData.level ?? '',
            category: data.courseData.category,
            languages: data.courseData.languages,
            featured: data.courseData.featured,
            places: data.courseData.places,
            price: data.courseData.price,
            discount: data.courseData.discount,
            description: data.courseData.description,
            courseType: data.courseData.courseType ?? 'PRIVATE',

            startDay: startDay,
            startMonth: startMonth,
            startYear: startYear,

            // instructor: data.courseData.instructor
          })

          this.cdr.detectChanges()
        }
      })
    }
  }

  ngOnInit() {
    const currentYear = new Date().getFullYear()
    this.years = Array.from({ length: 6 }, (_, i) => currentYear + i)

    this.loading$ = this.store.select(selectCourseLoading)
    this.error$ = this.store.select(selectCourseError)
    this.createSuccess$ = this.store.select(selectCourseCreateSuccess)

    this.courseDataForm.valueChanges.subscribe(() => {
      // Reset saved state if user edits the form
      if (this.formSavedSuccessfully) {
        this.formSavedSuccessfully = false
        this.cdr.detectChanges()
      }

      this.store.dispatch(clearCourseError())
    })
  }
  private destroy$ = new Subject<void>()
  private isValidDate(y: number, m: number, d: number): boolean {
    if (!y || !m || !d) return false
    const dt = new Date(y, m - 1, d)
    return (
      dt.getFullYear() === y && dt.getMonth() + 1 === m && dt.getDate() === d
    )
  }

  onSave() {
    this.submitted = true
    if (!this.courseDataForm.invalid) {
      const y = Number(this.courseDataForm.value.startYear)
      const m = Number(this.courseDataForm.value.startMonth)
      const d = Number(this.courseDataForm.value.startDay)

      // Compose ISO date only if all parts are present and valid
      let startDate: string | undefined = undefined
      if (y && m && d && this.isValidDate(y, m, d)) {
        startDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      }

      const courseData: CourseData = {
        ...this.courseDataForm.value,
        startDate: startDate,
        price: Number(this.courseDataForm.value.price),
        discount: this.courseDataForm.value.discount
          ? Number(this.courseDataForm.value.discount)
          : undefined,
      }

      console.log(courseData)

      if (this.courseId != null) {
        this.store.dispatch(
          updateCourse({ courseId: this.courseId, courseData: courseData })
        )
      } else {
        this.store.dispatch(createCourse({ courseData }))
      }

      this.createSuccess$
        .pipe()
        .pipe(takeUntil(this.destroy$))
        .subscribe((success) => {
          if (success !== null) {
            this.formSavedSuccessfully = true
            this.cdr.detectChanges()
            if (success?.entityId) {
              console.log('success = ', success)

              this.router.navigate(
                ['/admin/course/create-course', success?.entityId],
                {
                  replaceUrl: true,
                }
              )
            }
          }
        })
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }
}
