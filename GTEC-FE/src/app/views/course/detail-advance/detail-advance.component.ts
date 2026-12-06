import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { Component, Sanitizer } from '@angular/core'
import { CourseDescriptionComponent } from './components/course-description/course-description.component'
import { CourseCurriculumComponent } from './components/course-curriculum/course-curriculum.component'
import { CourseFAQComponent } from './components/course-faq/course-faq.component'
import { RightSidebarComponent } from './components/right-sidebar/right-sidebar.component'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'

import { languages, levels } from '@/app/common/constants'
import {
  ChapterResponse,
  Course,
  MediaResponse,
} from '@/app/core/models/course.model'
import { Subject, Subscription } from 'rxjs'
import { Store } from '@ngrx/store'
import { selectCourse } from '@/app/store/course/course.selector'
import { CommonModule } from '@angular/common'
import { currency, environment, isFrench } from '@/environments/environment'
import { ActivatedRoute } from '@angular/router'
import { User } from '@/app/core/models/user.model'
import {
  getisLoggedIn,
  getUser,
} from '@/app/store/authentication/authentication.selector'
import { loadCourseById } from '@/app/store/course/course.actions'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'
interface Html5Media {
  kind: 'html5'
  poster?: string
  sources: { src: string; type: string; size?: number }[]
}

interface EmbedMedia {
  kind: 'embed'
  provider: 'youtube' | 'vimeo' | 'other'
  url: SafeResourceUrl
}

type PlayerMedia = Html5Media | EmbedMedia

@Component({
  selector: 'app-detail-advance',
  standalone: true,
  imports: [
    AppMenuComponent,
    CourseDescriptionComponent,
    CourseCurriculumComponent,
    CourseFAQComponent,
    RightSidebarComponent,
    FooterComponent,

    CommonModule,
  ],
  templateUrl: './detail-advance.component.html',
  styles: ``,
})
export class DetailAdvanceComponent {
  currency = currency
  isFrench = isFrench
  uploadsBaseUrl = environment.uploadsBaseUrl
  currentUser!: User | null
  course?: Course | null = null
  levels = levels
  showsignin = false

  private subscription?: Subscription
  private destroy$ = new Subject<void>()

  constructor(
    private store: Store,
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer
  ) {
    this.subscription = this.store.select(selectCourse).subscribe((course) => {
      this.course = course
      const media = this.course?.mediaList?.find(
        (m) =>
          m.type.toLowerCase() === 'video' || m.type.toLowerCase() === 'link'
      )

      this.player = this.toPlayerMedia(media)
    })
    this.store.select(getUser).subscribe((user) => {
      this.currentUser = user
    })
    this.store.select(getisLoggedIn).subscribe((logged) => {
      this.showsignin = !logged
    })
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id')
      this.store.dispatch(loadCourseById({ courseId: +idParam! }))
    })
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
    this.subscription?.unsubscribe()
  }

  calculateTotalDuration(chapters?: ChapterResponse[]): number {
    if (!chapters) return 0
    let totalDuration = 0 // in hours
    chapters.forEach((chapter) => {
      chapter.lessons?.forEach((lesson) => {
        if (lesson.duration && lesson.duration > 0) {
          totalDuration += lesson.duration
        } else {
          const hasVideo = lesson.media?.type === 'video'
          totalDuration += hasVideo ? 2 : 2 // default 2 hours if no duration
        }
      })
    })

    return totalDuration
  }

  getLanguageLabels(codes: string[] | undefined): string[] {
    if (!codes) return []
    const labelKey = this.isFrench ? 'label_fr' : 'label_en'
    return codes.map((code) => {
      const lang = languages.find((l) => l.value === code)
      return lang![labelKey]
    })
  }

  totalLessons(chapters?: ChapterResponse[]): number {
    if (!chapters) return 0
    return chapters.reduce(
      (total, chapter) => total + (chapter.lessons?.length || 0),
      0
    )
  }

  get courseImageUrl(): string | null {
    if (this.course?.mediaList?.length) {
      const imageMedia = this.course.mediaList.find((m) => m.type === 'image')
      return imageMedia ? imageMedia.url : null
    }
    return null
  }
  /* 
  getVideoUrl(): string | null {
    const media = this.course?.mediaList?.find(
      (m) => m.type.toLowerCase() === 'video' || m.type.toLowerCase() === 'link'
    )

    if (!media) return null

    if (media.type.toLowerCase() === 'video') {
      return this.baseUrl + media.url
    } else if (media.type.toLowerCase() === 'link') {
      return media.url
    }

    return null
  }
 */
  // TS
  /*  get video(): {
    kind: 'html5' | 'embed'
    url: string | SafeResourceUrl
  } | null {
    const m = this.course?.mediaList?.find((x) =>
      ['video', 'file', 'link', 'video/mp4'].includes(x.type.toLowerCase())
    )
    if (!m) return null

    const t = m.type.toLowerCase()
    const isFile = t === 'video' || t === 'file' || t.startsWith('video/')
    const url = this.buildPublicUrl(m, isFile)

    const isYouTube = /(youtube\.com|youtu\.be)\//i.test(url)
    const isVimeo = /vimeo\.com\//i.test(url)
    const isMp4 = /\.mp4(\?|$)/i.test(url)

    if (!isFile && (isYouTube || isVimeo || !isMp4)) {
      // embed branch
      const safe = this.sanitizer.bypassSecurityTrustResourceUrl(
        isYouTube
          ? this.toYouTubeEmbed(url)
          : isVimeo
            ? this.toVimeoEmbed(url)
            : url
      )
      return { kind: 'embed', url: safe }
    }
    return { kind: 'html5', url } // mp4
  }

  private buildPublicUrl(media: MediaResponse, isFile: boolean): string {
    if (media.type == 'video') {
      return `${this.uploadsBaseUrl}${media.url}`
    }
    if (/^https?:\/\//i.test(media.url)) return media.url
    else return ''
  }

  toYouTubeEmbed(u: string): string {
    const m =
      u.match(/(?:v=|\/)([0-9A-Za-z_-]{11})(?:\?|&|$)/) ||
      u.match(/youtu\.be\/([0-9A-Za-z_-]{11})/)
    return m?.[1] ? `https://www.youtube.com/embed/${m[1]}` : u
  }
  toVimeoEmbed(u: string): string {
    const m = u.match(/vimeo\.com\/(\d+)/)
    return m?.[1] ? `https://player.vimeo.com/video/${m[1]}` : u
  } */

  // --------------------
  // Player helpers
  // --------------------
  player?: PlayerMedia

  private buildPublicUrl(media: MediaResponse): string {
    // Prefix API base if provided (avoid trailing slash duplication)
    if (media.type == 'video') {
      return `${this.uploadsBaseUrl}${media.url}`
    }
    if (/^https?:\/\//i.test(media.url)) return media.url
    else return ''
  }

  private toPlayerMedia(media?: MediaResponse): PlayerMedia | undefined {
    if (!media || !media.url) return undefined

    const typeLower = (media.type || '').toLowerCase()
    const isDeclaredFile =
      typeLower === 'video' || typeLower.startsWith('video/')

    // If it's a backend-stored file, convert to a public URL
    const resolvedUrl = isDeclaredFile
      ? this.buildPublicUrl(media)
      : media.url.trim()

    // Provider detection (after resolving URL)
    const isYouTube = /(youtube\.com|youtu\.be)\//i.test(resolvedUrl)
    const isVimeo = /vimeo\.com\//i.test(resolvedUrl)
    const isHttp = /^https?:\/\//i.test(resolvedUrl)
    const isMp4 =
      /\.mp4(\?|$)/i.test(resolvedUrl) || typeLower.includes('video/mp4')

    if (isYouTube || isVimeo) {
      const provider: 'youtube' | 'vimeo' = isYouTube ? 'youtube' : 'vimeo'

      return {
        kind: 'embed',
        provider,
        url: this.sanitizer.bypassSecurityTrustResourceUrl(
          this.toEmbedUrl(resolvedUrl, provider)
        ),
      }
    }

    // Any other external non-mp4 URL → embed in iframe (e.g., SaaS/protected player)
    if (isHttp && !isMp4) {
      return {
        kind: 'embed',
        provider: 'other',
        url: this.sanitizer.bypassSecurityTrustResourceUrl(resolvedUrl),
      }
    }

    // Default: treat as HTML5 mp4 file (local or remote)
    return {
      kind: 'html5',
      poster: undefined,
      sources: [{ src: resolvedUrl, type: 'video/mp4' }],
    }
  }

  private toEmbedUrl(url: string, provider: 'youtube' | 'vimeo'): string {
    if (provider === 'youtube') {
      // support youtu.be/ID and youtube.com/watch?v=ID
      const idMatch =
        url.match(/(?:v=|\/)([0-9A-Za-z_-]{11})(?:\?|&|$)/) ||
        url.match(/youtu\.be\/([0-9A-Za-z_-]{11})/)
      const id = idMatch?.[1] ?? ''
      return id ? `https://www.youtube.com/embed/${id}` : url
    } else {
      // vimeo.com/ID
      const idMatch = url.match(/vimeo\.com\/(\d+)/)
      const id = idMatch?.[1] ?? ''
      return id ? `https://player.vimeo.com/video/${id}` : url
    }
  }

  // Narrowed getters for template (no union headaches)
  get html5(): Html5Media | null {
    return this.player?.kind === 'html5' ? (this.player as Html5Media) : null
  }

  get embed(): EmbedMedia | null {
    return this.player?.kind === 'embed' ? (this.player as EmbedMedia) : null
  }

  getLevel(level: string | undefined): string | undefined {
    const selected = this.levels?.find((l) => l.value === level)
    if (!selected) return level
    return this.isFrench ? selected.label_fr : selected.label_en
  }
}
