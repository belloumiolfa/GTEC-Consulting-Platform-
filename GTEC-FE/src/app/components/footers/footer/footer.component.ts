import {
  CommunityList,
  CompanyList,
  LanguageList,
  SocialList,
  TeachingList,
} from '@/app/common/footer-item'
import { CommonModule } from '@angular/common'
import { Component, Input, OnInit } from '@angular/core'
import { RouterModule } from '@angular/router'
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap'
import { LogoBoxComponent } from '../../logo-box/logo-box.component'
import { credits, currentYear } from '@/environments/environment'
import { SettingsServiceService } from '@/app/core/service/settings-service.service'
import {
  GeneralSettings,
  SocialSettings,
  Success,
} from '@/app/core/models/config.model'

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, NgbDropdownModule, RouterModule, LogoBoxComponent],
  templateUrl: './footer.component.html',
  styles: ``,
})
export class FooterComponent implements OnInit {
  credits = credits
  currentYear = currentYear

  @Input() mode: string = ''
  @Input() className: string = ''

  companies = CompanyList
  communities = CommunityList
  teaching = TeachingList
  languages = LanguageList

  // Loaded from backend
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

  constructor(private settingsService: SettingsServiceService) {}

  ngOnInit(): void {
    this.loadGeneralSettings()
    this.loadSocialSettings()
  }

  private loadGeneralSettings(): void {
    this.settingsService.getSettings().subscribe({
      next: (res: Success<GeneralSettings>) => {
        this.generalSettings = res.data

        // Example: override credits with value from backend if you want
        if (this.generalSettings?.copyright) {
          this.credits.name = this.generalSettings.copyright
        }
      },
      error: (err) => {
        console.error('Error loading general settings for footer', err)
      },
    })
  }

  private loadSocialSettings(): void {
    this.settingsService.getSocialSettings().subscribe({
      next: (res: Success<SocialSettings>) => {
        this.socialSettings = res.data
        this.buildSocialLinks()
      },
      error: (err) => {
        console.error('Error loading social settings for footer', err)
      },
    })
  }

  private buildSocialLinks(): void {
    const s = this.socialSettings
    if (!s) {
      this.socialLinks = []
      return
    }

    // You can either build from scratch:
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
