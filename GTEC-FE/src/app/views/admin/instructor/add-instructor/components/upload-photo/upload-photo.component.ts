import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core'

@Component({
  selector: 'app-upload-photo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upload-photo.component.html',
  styleUrl: './upload-photo.component.scss',
})
export class UploadPhotoComponent {
  @Input() photo!: string | undefined | null
  @Output() photoChange = new EventEmitter<File | null>()

  selectedFile: File | null = null
  basicUrl = environment.uploadsBaseUrl

  photoPreview: string = 'assets/images/avatar/13.png' // default initially

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['photo'] && !this.selectedFile) {
      this.updatePhotoPreviewFromInput()
    }
  }

  private updatePhotoPreviewFromInput(): void {
    this.photoPreview = this.photo
      ? this.basicUrl + this.photo
      : 'assets/images/avatar/13.png'
  }
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0]

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        this.photoPreview = e.target?.result as string
      }
      reader.readAsDataURL(this.selectedFile)

      this.photoChange.emit(this.selectedFile)
    }
  }
  removePhoto() {
    this.selectedFile = null
    this.photoPreview = 'assets/images/avatar/13.png' // reset to default
    this.photoChange.emit(null)

    // Also clear the input file value to allow re-uploading same file if needed
    const inputFile = document.getElementById(
      'uploadfile-1'
    ) as HTMLInputElement
    if (inputFile) {
      inputFile.value = ''
    }
  }
}
