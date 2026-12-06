import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'
import { Success } from '@/app/core/models/auth.model'
import {
  clearCourseError,
  createChapter,
  deleteChapter,
  deleteCourse,
  loadCourses,
  updateChapter,
} from '@/app/store/course/course.actions'
import {
  selectChapter,
  selectCourse,
  selectCourseCreateSuccess,
  selectCourseError,
  selectCourseLoading,
} from '@/app/store/course/course.selector'
import { CommonModule } from '@angular/common'
import { Component, inject, Input, TemplateRef } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { select, Store } from '@ngrx/store'
import { Observable, takeUntil } from 'rxjs'

@Component({
  selector: 'app-add-lecture',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './add-lecture.component.html',
  styleUrl: './add-lecture.component.scss',
})
export class AddLectureComponent {
  @Input() courseId!: number | null
  @Input() chapterId: number | undefined
  @Input() isEditMode: boolean = false

  public modalService = inject(NgbModal)

  openModal(content: TemplateRef<any>) {
    this.modalService.open(content)
  }
  public fb = inject(UntypedFormBuilder)

  chapterForm!: UntypedFormGroup
  submitted: boolean = false
  store = inject(Store)
  loading$!: Observable<boolean>
  error$!: Observable<{ [key: string]: string } | null>
  createSuccess$!: Observable<Success | null | undefined>

  constructor() {
    this.chapterForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
    })
  }
  get form() {
    return this.chapterForm.controls
  }

  ngOnInit() {
    this.loading$ = this.store.select(selectCourseLoading)
    this.error$ = this.store.select(selectCourseError)
    this.createSuccess$ = this.store.select(selectCourseCreateSuccess)

    this.chapterForm.valueChanges.pipe(takeUntil(this.error$)).subscribe(() => {
      this.store.dispatch(clearCourseError())
    })

    this.store
      .pipe(select(selectChapter(this.chapterId)))
      .subscribe((chapter) => {
        if (chapter) {
          this.chapterForm.patchValue({
            name: chapter.name,
            description: chapter.description,
          })
        }
      })
  }

  onSaveChapter(event?: Event) {
    event?.preventDefault()
    this.submitted = true

    if (this.chapterForm.valid) {
      if (this.isEditMode) {
        this.store.dispatch(
          updateChapter({
            chapterId: this.chapterId,
            chapterData: this.chapterForm.value,
          })
        )
      } else {
        this.store.dispatch(
          createChapter({
            courseId: this.courseId,
            chapterData: this.chapterForm.value,
          })
        )
      }
    }

    this.createSuccess$.pipe().subscribe((success) => {
      if (success !== null) {
        // Reset form after dispatch
        this.chapterForm.reset() // 🔄 Clear form
        this.submitted = false // ✅ Reset submission state

        // Optional: Mark form as pristine/untouched again
        this.chapterForm.markAsPristine()
        this.chapterForm.markAsUntouched()
      }
    })
  }
  onDelete(id: number | undefined) {
    if (!id) return

    const modalRef = this.modalService.open(ConfirmModalComponent)

    modalRef.result
      .then((result) => {
        if (result === true) {
          // User confirmed deletion
          this.store.dispatch(deleteChapter({ chapterId: id }))
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }
}
