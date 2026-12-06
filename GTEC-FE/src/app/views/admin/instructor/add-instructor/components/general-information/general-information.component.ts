import { Component, EventEmitter, Input, Output } from '@angular/core'
import { UploadPhotoComponent } from '../upload-photo/upload-photo.component'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormGroup,
} from '@angular/forms'
import { CommonModule } from '@angular/common'
import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { Observable } from 'rxjs'
import { Store } from '@ngrx/store'
import {
  selectAllCourses,
  selectCourse,
} from '@/app/store/course/course.selector'

@Component({
  selector: 'app-general-information',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    ReactiveFormsModule,
    CommonModule,
    SelectFormInputDirective,
  ],
  templateUrl: './general-information.component.html',
  styleUrl: './general-information.component.scss',
})
export class GeneralInformationComponent {
  @Input() formGroup!: UntypedFormGroup
  @Input() submitted: boolean = false
  @Input() error$!: Observable<{ [key: string]: string } | null>
  @Output() photoChange = new EventEmitter<File | null>()
  @Input() photo!: string | undefined | null
  courseList!: any
  get form() {
    return this.formGroup.controls
  }

  constructor(private store: Store) {
    store.select(selectAllCourses).subscribe((data) => {
      this.courseList = data
    })
  }

  // Forward event from UploadPhotoComponent
  onPhotoChange(file: File | null) {
    this.photoChange.emit(file)
  }
}
