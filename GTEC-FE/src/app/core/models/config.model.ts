// config.model.ts
export interface ConfigValues {
  generalSettings: GeneralSettings
  notificationSettings: NotificationSettings
  socialSetting: SocialSettings
  comptSettings?: any
  emailSettings: EmailSettings
}

export interface GeneralSettings {
  copyright: string
  siteEmail: string
  supportEmail?: string
  description: string
  phone: string
  allowRegistration: 'ENABLED' | 'DISABLED'
  addresses: string[]
}

export interface NotificationSettings {
  WithdrawalActivity: boolean
  WeeklyReport: boolean
  PasswordChange: boolean
  PlaySound: boolean
  JoiningNewInstructors: boolean
  instructorAddedNewCourse: boolean
  instructorUpdateCourse: boolean
  CourseWeeklyReport: boolean
  JoiningNewStudent: boolean
  studentsPurchase: boolean
}

export interface SocialSettings {
  facebook?: string
  facebookIcon?: string
  facebookColor?: string

  google?: string
  googleIcon?: string
  googleColor?: string

  instagram?: string
  instagramIcon?: string
  instagramColor?: string

  twitter?: string
  twitterIcon?: string
  twitterColor?: string

  youtube?: string
  youtubeIcon?: string
  youtubeColor?: string

  tiktok?: string
  tiktokIcon?: string
  tiktokColor?: string

  telegram?: string
  telegramIcon?: string
  telegramColor?: string

  pinterest?: string
  pinterestIcon?: string
  pinterestColor?: string

  reddit?: string
  redditIcon?: string
  redditColor?: string

  discord?: string
  discordIcon?: string
  discordColor?: string
}

export interface EmailSettings {
  type: string
  smtpHost: string
  smtpPort: number
  smtpSecurity: string
  smtpUsername: string
  smtpPassword: string
  senderEmail: string
  senderName: string
  externalEmail?: string
  receiver: string
}

export interface Activity {
  navigator: string
  ip: string
  date: string
}
export interface Success<T = any> {
  message: string
  data: T
}
