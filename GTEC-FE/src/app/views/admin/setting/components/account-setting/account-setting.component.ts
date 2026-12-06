import { Component, inject, TemplateRef } from '@angular/core'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { UpdatePasswordComponent } from '@/app/views/student/edit-profile/components/update-password/update-password.component'
import { SettingsServiceService } from '@/app/core/service/settings-service.service'
import { ToastrService } from 'ngx-toastr'
import { ConfirmModalComponent } from '@/app/components/confirm-modal/confirm-modal.component'

@Component({
  selector: 'account-setting',
  standalone: true,
  imports: [UpdatePasswordComponent],
  templateUrl: './account-setting.component.html',
  styles: ``,
})
export class AccountSettingComponent {
  public modalservice = inject(NgbModal)
  private settingsService = inject(SettingsServiceService)
  private toastr = inject(ToastrService)

  images: string[] = []
  selectedFiles: File[] = []
  selectedFilesNames: string[] = []
  uploading = false

  constructor(private modalService: NgbModal) {
    this.loadImages()
  }

  // =========================
  //  PASSWORD MODAL
  // =========================
  openModal(content: TemplateRef<any>) {
    this.modalservice.open(content, { centered: true })
  }

  // =========================
  //       IMAGES LOGIC
  // =========================

  private loadImages(): void {
    this.settingsService.getImages().subscribe({
      next: (res) => {
        this.images = res.data ?? []
      },
      error: () => {
        this.toastr.error(
          "Impossible de charger les images d'accueil.",
          'Erreur'
        )
      },
    })
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement
    if (!input.files || input.files.length === 0) {
      this.selectedFiles = []
      this.selectedFilesNames = []
      return
    }

    this.selectedFiles = Array.from(input.files)
    this.selectedFilesNames = this.selectedFiles.map((f) => f.name)
  }

  onUploadImages(): void {
    if (!this.selectedFiles.length) {
      this.toastr.warning('Veuillez sélectionner au moins une image.')
      return
    }

    this.uploading = true

    this.settingsService.uploadImages(this.selectedFiles).subscribe({
      next: (res) => {
        this.uploading = false

        // Sync with backend
        this.images = res.data ?? []

        // Reset file selection
        this.selectedFiles = []
        this.selectedFilesNames = []
        const input = document.getElementById(
          'image'
        ) as HTMLInputElement | null
        if (input) input.value = ''

        this.toastr.success(
          res.message || "Les images d'accueil ont été mises à jour.",
          'Succès'
        )
      },
      error: () => {
        this.uploading = false
        this.toastr.error(
          "Une erreur s'est produite lors du téléversement.",
          'Erreur'
        )
      },
    })
  }

  onDeleteImage(img: string): void {
    const modalRef = this.modalService.open(ConfirmModalComponent)
    modalRef.result
      .then((result) => {
        if (result === true) {
          // Remove instantly from UI
          const previousImages = [...this.images]
          this.images = this.images.filter((i) => i !== img)

          this.settingsService.deleteImage(img).subscribe({
            next: (res) => {
              this.toastr.success(res.message, 'Succès')
              // optional backend sync:
              // this.images = res.data ?? this.images
            },
            error: () => {
              // rollback on failure
              this.images = previousImages
              this.toastr.error(
                'Impossible de supprimer cette image pour le moment.',
                'Erreur'
              )
            },
          })
        }
      })
      .catch(() => {
        // User dismissed modal
      })
  }
}
