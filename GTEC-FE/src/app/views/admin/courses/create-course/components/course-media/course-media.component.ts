import { Success } from '@/app/core/models/auth.model'
import { MediaData } from '@/app/core/models/course.model'
import {
  clearCourseError,
  updateMedia,
  addMedia,
  loadCourses,
  deleteMedia,
} from '@/app/store/course/course.actions'
import {
  selectCourseLoading,
  selectCourseError,
  selectCourseCreateSuccess,
  selectCourse,
} from '@/app/store/course/course.selector'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import {
  Component,
  OnInit,
  Input,
  inject,
  ChangeDetectorRef,
} from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
} from '@angular/forms'
import { ActivatedRoute } from '@angular/router'
import { Store, select } from '@ngrx/store'
import { LightgalleryModule } from 'lightgallery/angular'
import { Observable } from 'rxjs'
import { AddVideoComponent } from '../add-video/add-video.component'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'

@Component({
  selector: 'course-media',
  standalone: true,
  imports: [
    LightgalleryModule,
    FormsModule,
    CommonModule,
    ReactiveFormsModule,
    AddVideoComponent,
  ],
  templateUrl: './course-media.component.html',
  styleUrls: ['./course-media.component.scss'],
})
export class CourseMediaComponent implements OnInit {
  @Input() courseId!: number | null
  private baseUrl = environment.uploadsBaseUrl

  public fb = inject(UntypedFormBuilder)
  store = inject(Store)
  private cdr = inject(ChangeDetectorRef)

  courseMediaForm!: UntypedFormGroup
  submitted: boolean = false
  loading$!: Observable<boolean>
  createSuccess$!: Observable<Success | null | undefined>
  error$!: Observable<{ [key: string]: string } | null>
  formSavedSuccessfully: boolean = false
  imagePreviewUrl!: string

  courseImageUrl: string | null = null
  videoPreviewUrl: string | null = null
  courseImage: any | null = null
  videoPreview: any | null = null

  private oldPreviewUrl: string | null = null

  constructor(private modalService: NgbModal) {
    this.courseMediaForm = this.fb.group({
      image: [null],
      mediaFile: [null],
      mediaUrl: [''],
    })
  }

  get form() {
    return this.courseMediaForm.controls
  }

  ngOnInit() {
    this.loading$ = this.store.select(selectCourseLoading)
    this.error$ = this.store.select(selectCourseError)
    this.createSuccess$ = this.store.select(selectCourseCreateSuccess)

    this.courseMediaForm.valueChanges.subscribe(() => {
      if (this.formSavedSuccessfully) {
        this.formSavedSuccessfully = false
        this.cdr.detectChanges()
      }
      this.store.dispatch(clearCourseError())
    })

    this.store.pipe(select(selectCourse)).subscribe((data) => {
      if (data?.mediaList && data.mediaList.length > 0) {
        const firstImage = data.mediaList.find(
          (media) => media.type.toLowerCase() === 'image'
        )
        if (firstImage?.url) {
          this.courseImageUrl = this.baseUrl + firstImage.url
          this.courseImage = firstImage
        }

        const videoFileMedia = data.mediaList.find(
          (media) => media.type.toLowerCase() === 'video'
        )
        const videoLinkMedia = data.mediaList.find(
          (media) => media.type.toLowerCase() === 'link'
        )

        if (videoFileMedia?.url) {
          //  this.courseMediaForm.patchValue({ mediaFile: videoFileMedia })
          this.videoPreview = videoFileMedia
          this.videoPreviewUrl = this.baseUrl + videoFileMedia.url
        } else if (videoLinkMedia?.url) {
          this.videoPreview = videoLinkMedia
          this.courseMediaForm.patchValue({ mediaUrl: videoLinkMedia.url })
          this.videoPreviewUrl = videoLinkMedia.url
        }
      }
    })
  }

  onVideoFileChanged(file: File | null): void {
    if (this.oldPreviewUrl) {
      URL.revokeObjectURL(this.oldPreviewUrl)
    }

    this.videoPreviewUrl = file ? URL.createObjectURL(file) : null
    this.oldPreviewUrl = this.videoPreviewUrl

    // this.courseMediaForm.patchValue({ mediaFile: file })
  }

  onVideoUrlChanged(url: string): void {
    this.videoPreviewUrl = url || null
  }

  onImageFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement
    if (input.files && input.files.length > 0) {
      const file = input.files[0]

      const allowedTypes = ['image/gif', 'image/jpeg', 'image/png']
      if (!allowedTypes.includes(file.type)) {
        console.error('Invalid image type')
        return
      }

      this.courseMediaForm.patchValue({ image: file })

      const reader = new FileReader()
      reader.onload = () => {
        this.imagePreviewUrl = reader.result as string
        this.cdr.detectChanges()
      }
      reader.readAsDataURL(file)
    }
  }

  onRemoveImage(): void {
    this.courseMediaForm.patchValue({ image: null })
    this.imagePreviewUrl = ''
    this.courseImageUrl = null
    this.courseImage = null
    this.cdr.detectChanges()
  }

  onSave(): void {
    this.submitted = true

    if (this.courseMediaForm.invalid || !this.courseId) {
      console.warn('Form invalid', this.courseMediaForm.errors)
      return
    }

    const formData = this.courseMediaForm.value
    const mediaDataArray: MediaData[] = []

    if (formData.image) {
      mediaDataArray.push({
        id: 1,
        type: 'image',
        file: formData.image,
        fileKey: formData.image.name,
        title: 'Course Image',
      })
    }

    if (formData.mediaFile) {
      mediaDataArray.push({
        id: 2,
        type: 'video',
        file: formData.mediaFile,
        fileKey: formData.mediaFile.name,
        title: 'Course Video',
      })
    } else if (formData.mediaUrl) {
      mediaDataArray.push({
        id: 3,
        type: 'link',
        link: formData.mediaUrl,
        title: 'Course Video Link',
      })
    }

    console.log(mediaDataArray)

    if (mediaDataArray.length > 0) {
      const isUpdate = !!this.videoPreview || !!this.courseImage

      this.store.dispatch(
        isUpdate
          ? updateMedia({ courseId: this.courseId, mediaData: mediaDataArray })
          : addMedia({ courseId: this.courseId, mediaData: mediaDataArray })
      )

      this.createSuccess$.subscribe((success) => {
        if (success !== null) {
          this.formSavedSuccessfully = true
          this.cdr.detectChanges()

          /*           
          
          this.courseImageUrl = null
          this.videoPreviewUrl = null
          this.courseImage = null
          this.videoPreview = null
 */
        }
      })
    }
  }
  onDelete(type: string) {
    console.log(this.courseImage)
    console.log(this.videoPreview)

    if (!this.courseImage) return
    if (!this.videoPreview) return

    const modalRef = this.modalService.open(ConfirmModalComponent)

    modalRef.result
      .then((result) => {
        if (result === true) {
          if (type === 'image' && this.courseImage != null) {
            this.store.dispatch(deleteMedia({ mediaId: this.courseImage.id }))
            this.courseImageUrl = null
            this.courseImage = null
          } else if (type === 'video' && this.videoPreview != null) {
            console.log('here video delete  ')
            this.store.dispatch(deleteMedia({ mediaId: this.videoPreview?.id }))
            this.videoPreviewUrl = null
            this.videoPreview = null
          }
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }
}
//            this.store.dispatch(deleteMedia({ mediaId: this.videoPreview?.id }))
