import {
  Component,
  OnInit,
  Input,
  inject,
  TemplateRef,
  ChangeDetectorRef,
} from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { CommonModule } from '@angular/common'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { select, Store } from '@ngrx/store'
import { Observable } from 'rxjs'

import { Success } from '@/app/core/models/auth.model'
import { LessonData } from '@/app/core/models/course.model'
import {
  clearCourseError,
  createLesson,
  loadCourses,
  updateLesson,
} from '@/app/store/course/course.actions'
import {
  selectCourseCreateSuccess,
  selectCourseError,
  selectCourseLoading,
  selectLesson,
} from '@/app/store/course/course.selector'

import { environment } from '@/environments/environment'
import { LightgalleryModule } from 'lightgallery/angular'
import { AddVideoComponent } from '../add-video/add-video.component'

@Component({
  selector: 'app-add-topic',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    LightgalleryModule,
    AddVideoComponent,
  ],
  templateUrl: './add-topic.component.html',
  styleUrls: ['./add-topic.component.scss'],
})
export class AddTopicComponent implements OnInit {
  @Input() chapterId?: number
  @Input() lessonId?: number
  @Input() isEditMode = false

  private fb = inject(UntypedFormBuilder)
  private store = inject(Store)
  private modalService = inject(NgbModal)
  private cdr = inject(ChangeDetectorRef)

  topicForm!: UntypedFormGroup
  videoPreviewUrl: string | null = null
  videoPreview: any = null
  private baseUrl = environment.uploadsBaseUrl
  private oldPreviewUrl: string | null = null

  loading$!: Observable<boolean>
  createSuccess$!: Observable<Success | null | undefined>
  error$!: Observable<{ [key: string]: string } | null>
  submitted = false

  constructor() {
    this.topicForm = this.fb.group({
      title: ['', Validators.required],
      duration: [''],
      content: ['', Validators.required],
      access: [true, Validators.required],
      mediaType: [''],
      mediaFile: [null],
      mediaUrl: [''],
    })
  }
  get form() {
    return this.topicForm.controls
  }

  ngOnInit() {
    this.loading$ = this.store.select(selectCourseLoading)
    this.error$ = this.store.select(selectCourseError)
    this.createSuccess$ = this.store.select(selectCourseCreateSuccess)

    this.topicForm.valueChanges.subscribe(() => {
      this.store.dispatch(clearCourseError())
    })

    if (this.chapterId !== undefined && this.lessonId !== undefined) {
      this.store
        .pipe(select(selectLesson(this.chapterId, this.lessonId)))
        .subscribe((data) => {
          if (data) {
            this.topicForm.patchValue({
              title: data.title,
              duration: data.duration,
              content: data.content,
              access: data.access ?? true,
            })

            const media = data.media

            if (media?.type === 'video' && media.url) {
              this.topicForm.patchValue({
                mediaFile: null,
                mediaUrl: '',
                mediaType: 'video',
              })
              this.videoPreview = media
              this.videoPreviewUrl = this.baseUrl + media.url
            }

            if (media?.type === 'link' && media.url) {
              this.topicForm.patchValue({
                mediaUrl: media.url,
                mediaFile: null,
                mediaType: 'link',
              })
              this.videoPreview = media
              this.videoPreviewUrl = media.url
            }
          }
        })
    }
  }

  openModal(content: TemplateRef<any>) {
    this.modalService.open(content)
  }

  onAccessChange(value: 'free' | 'premium') {
    this.topicForm.patchValue({ access: value === 'free' })
  }

  onVideoFileChanged(file: File | null): void {
    if (this.oldPreviewUrl) {
      URL.revokeObjectURL(this.oldPreviewUrl)
    }

    this.videoPreviewUrl = file ? URL.createObjectURL(file) : null
    this.oldPreviewUrl = this.videoPreviewUrl
  }

  onVideoUrlChanged(url: string): void {
    this.videoPreviewUrl = url || null
  }

  onSave(): void {
    this.submitted = true

    if (this.topicForm.invalid || this.chapterId === undefined) {
      console.warn('Form invalid', this.topicForm.errors)
      return
    }

    const lessonData: LessonData = this.topicForm.value

    const mediaFile = this.topicForm.get('mediaFile')?.value
    const mediaUrl = this.topicForm.get('mediaUrl')?.value?.trim()

    if (!!mediaFile) {
      lessonData.mediaType = 'video'
      lessonData.mediaFile = mediaFile
      lessonData.mediaUrl = ''
    } else if (mediaUrl) {
      lessonData.mediaType = 'link'
      lessonData.mediaFile = null
      lessonData.mediaUrl = mediaUrl
    }

    if (this.isEditMode && this.lessonId !== undefined) {
      this.store.dispatch(updateLesson({ lessonId: this.lessonId, lessonData }))
    } else {
      this.store.dispatch(
        createLesson({ chapterId: this.chapterId, lessonData })
      )
    }

    const successSub = this.createSuccess$.subscribe((success) => {
      if (success !== null) {
        this.topicForm.reset()
        this.submitted = false
        this.topicForm.markAsPristine()
        this.topicForm.markAsUntouched()
        this.videoPreviewUrl = null
        this.videoPreview = null
        this.modalService.dismissAll()
        this.cdr.detectChanges()
        successSub.unsubscribe()
      }
    })
  }
}
/**
 

{
    "title": "fffff",
    "content": "sdf",
    "access": false,
    "mediaFile": {
        "id": 25,
        "type": "video",
        "url": "/uploads/media/course5/caec5702-2481-4ae7-a1fa-89ec65a1e2aa.mp4",
        "title": null,
        "createdAt": null,
        "updatedAt": null
    },
    "mediaUrl": "",
    "mediaType": "video"
}



 */
