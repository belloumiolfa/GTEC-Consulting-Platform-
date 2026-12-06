import { SocialSettings, Success } from '@/app/core/models/config.model'
import { SettingsServiceService } from '@/app/core/service/settings-service.service'
import { CommonModule } from '@angular/common'
import { Component } from '@angular/core'
import { FormGroup, FormBuilder, ReactiveFormsModule } from '@angular/forms'
import { ToastrService } from 'ngx-toastr'

@Component({
  selector: 'social-setting',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './social-setting.component.html',
  styles: ``,
})
export class SocialSettingComponent {
  form!: FormGroup

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsServiceService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      facebook: [''],
      instagram: [''],
      twitter: [''],
      youtube: [''],
      tiktok: [''],
      telegram: [''],
      pinterest: [''],
      reddit: [''],
      discord: [''],
    })

    this.loadSettings()
  }

  loadSettings() {
    this.settingsService.getSocialSettings().subscribe({
      next: (res: Success<SocialSettings>) => {
        if (res.data) {
          this.form.patchValue(res.data)
        }
      },
      error: () =>
        this.toastr.error('Erreur lors du chargement des réseaux sociaux'),
    })
  }

  onSubmit() {
    this.settingsService.updateSocialSettings(this.form.value).subscribe({
      next: (res: { message: any }) => this.toastr.success(res.message),
      error: () => this.toastr.error('Erreur lors de la mise à jour'),
    })
  }

  onReset() {
    this.settingsService.resetSocialSettings().subscribe({
      next: (res: { data: any; message: any }) => {
        this.form.reset(res.data || {})
        this.toastr.info(res.message)
      },
      error: () => this.toastr.error('Erreur lors de la réinitialisation'),
    })
  }
}
