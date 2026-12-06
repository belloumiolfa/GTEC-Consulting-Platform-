import { CommonModule } from '@angular/common'
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
} from '@angular/core'
import { ReactiveFormsModule, FormsModule, FormGroup } from '@angular/forms'

@Component({
  selector: 'app-add-video',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './add-video.component.html',
  styleUrls: ['./add-video.component.scss'], // ✅ Fixed typo (styleUrl -> styleUrls)
})
export class AddVideoComponent implements OnChanges {
  @Input() parentForm!: FormGroup
  @Input() videoPreviewUrl!: string | null

  @Output() videoUrlChanged = new EventEmitter<string>()
  @Output() videoFileChanged = new EventEmitter<File | null>()
  @Output() onDeleteChange = new EventEmitter()

  showUploadSection = true
  showUrlInput = true

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parentForm'] || changes['videoPreviewUrl']) {
      const hasUrl = this.parentForm?.get('mediaUrl')?.value
      const hasFile = this.parentForm?.get('mediaFile')?.value

      this.showUrlInput = !hasFile
      this.showUploadSection = !!hasFile || !hasUrl
    }
  }

  onUrlVideo(event: Event): void {
    const input = event.target as HTMLInputElement
    const value = input.value.trim()

    this.parentForm.patchValue({ mediaUrl: value, mediaFile: null })
    this.videoUrlChanged.emit(value)
    this.videoFileChanged.emit(null)

    this.showUploadSection = !value
    this.showUrlInput = true
  }

  onVideoFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement
    if (input.files && input.files.length > 0) {
      const file = input.files[0]
      this.parentForm.patchValue({ mediaFile: file, mediaUrl: '' })

      this.videoFileChanged.emit(file)
      this.videoUrlChanged.emit('')

      this.showUploadSection = true
      this.showUrlInput = false
      // added video perview :
      // this.videoPreviewUrl = url
    } else {
      this.removeVideo()
    }
  }

  removeVideo(): void {
    this.onDeleteChange.emit()

    /*     
    this.parentForm.patchValue({ mediaFile: null, mediaUrl: '' })
    this.videoFileChanged.emit(null)
    this.videoUrlChanged.emit('')
 */

    this.showUploadSection = true
    this.showUrlInput = true
  }
}
