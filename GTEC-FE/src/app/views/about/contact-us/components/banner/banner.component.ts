import { CommonModule } from '@angular/common'
import { Component, OnInit } from '@angular/core'
import { SettingsServiceService } from '@/app/core/service/settings-service.service'
import { GeneralSettings, Success } from '@/app/core/models/config.model'

@Component({
  selector: 'contact-us-banner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './banner.component.html',
  styles: ``,
})
export class BannerComponent implements OnInit {
  generalSettings: GeneralSettings | null = null

  constructor(private settingsService: SettingsServiceService) {}

  ngOnInit(): void {
    this.loadGeneralSettings()
  }

  private loadGeneralSettings(): void {
    this.settingsService.getSettings().subscribe({
      next: (res: Success<GeneralSettings>) => {
        this.generalSettings = res.data
      },
      error: (err) => {
        console.error('Error loading general settings for contact banner', err)
      },
    })
  }

  // helper pour le template
  get addresses(): string[] {
    return this.generalSettings?.addresses ?? []
  }

  get phone(): string | undefined {
    return this.generalSettings?.phone
  }

  get email(): string | undefined {
    return this.generalSettings?.siteEmail || this.generalSettings?.supportEmail
  }
}
