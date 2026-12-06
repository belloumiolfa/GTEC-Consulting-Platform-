import { CommonModule } from '@angular/common'
import { Component, OnInit, inject } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { SettingsServiceService } from '@/app/core/service/settings-service.service'
import {
  GeneralSettings,
  SocialSettings,
  Success,
} from '@/app/core/models/config.model'

@Component({
  selector: 'contact-form',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './contact-form.component.html',
  styles: ``,
})
export class ContactFormComponent implements OnInit {
  contactForm!: UntypedFormGroup
  submitted = false

  // Settings from backend
  generalSettings: GeneralSettings | null = null
  socialSettings: SocialSettings | null = null

  // Computed list for template (url + icon + color)
  socialLinks: {
    key: string
    url?: string
    icon?: string
    color?: string
    label: string
  }[] = []

  private fb = inject(UntypedFormBuilder)

  constructor(private settingsService: SettingsServiceService) {}

  ngOnInit(): void {
    this.buildForm()
    this.loadGeneralSettings()
    this.loadSocialSettings()
  }

  // =========================
  //   CONTACT FORM
  // =========================

  private buildForm(): void {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required]],
    })
  }

  get form() {
    return this.contactForm.controls
  }

  onSubmit(): void {
    this.submitted = true

    if (this.contactForm.invalid) {
      return
    }

    // TODO: envoyer le message au backend (API contact)
    console.log('Contact form payload:', this.contactForm.value)
  }

  // =========================
  //   SETTINGS (GENERAL)
  // =========================

  private loadGeneralSettings(): void {
    this.settingsService.getSettings().subscribe({
      next: (res: Success<GeneralSettings>) => {
        this.generalSettings = res.data
      },
      error: (err) => {
        console.error('Error loading general settings for contact form', err)
      },
    })
  }

  // Helpers pour le template
  get addresses(): string[] {
    return this.generalSettings?.addresses ?? []
  }

  get phone(): string | undefined {
    return this.generalSettings?.phone
  }

  get email(): string | undefined {
    return this.generalSettings?.siteEmail || this.generalSettings?.supportEmail
  }

  // =========================
  //   SETTINGS (SOCIAL)
  // =========================

  private loadSocialSettings(): void {
    this.settingsService.getSocialSettings().subscribe({
      next: (res: Success<SocialSettings>) => {
        this.socialSettings = res.data
        this.buildSocialLinks()
      },
      error: (err) => {
        console.error('Error loading social settings for contact form', err)
      },
    })
  }

  private buildSocialLinks(): void {
    const s = this.socialSettings
    if (!s) {
      this.socialLinks = []
      return
    }

    this.socialLinks = []

    const pushIfUrl = (
      key: string,
      url?: string,
      icon?: string,
      color?: string,
      label?: string
    ) => {
      if (!url) return
      this.socialLinks.push({
        key,
        url,
        icon,
        color,
        label: label ?? key,
      })
    }

    pushIfUrl(
      'facebook',
      s.facebook,
      s.facebookIcon,
      s.facebookColor,
      'Facebook'
    )
    pushIfUrl(
      'instagram',
      s.instagram,
      s.instagramIcon,
      s.instagramColor,
      'Instagram'
    )
    pushIfUrl(
      'twitter',
      s.twitter,
      s.twitterIcon,
      s.twitterColor,
      'Twitter / X'
    )
    pushIfUrl('youtube', s.youtube, s.youtubeIcon, s.youtubeColor, 'YouTube')
    pushIfUrl('tiktok', s.tiktok, s.tiktokIcon, s.tiktokColor, 'TikTok')
    pushIfUrl(
      'telegram',
      s.telegram,
      s.telegramIcon,
      s.telegramColor,
      'Telegram'
    )
    pushIfUrl(
      'pinterest',
      s.pinterest,
      s.pinterestIcon,
      s.pinterestColor,
      'Pinterest'
    )
    pushIfUrl('reddit', s.reddit, s.redditIcon, s.redditColor, 'Reddit')
    pushIfUrl('discord', s.discord, s.discordIcon, s.discordColor, 'Discord')
    pushIfUrl('google', s.google, s.googleIcon, s.googleColor, 'Google')
  }
}
