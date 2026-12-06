import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  OnDestroy,
  OnInit,
} from '@angular/core'
import { CommonModule } from '@angular/common'
import { ActivatedRoute } from '@angular/router'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'

import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap'

import { Store } from '@ngrx/store'
import { filter, map, switchMap, takeUntil } from 'rxjs/operators'
import { Subject } from 'rxjs'

import { CourseContentComponent } from './components/course-content/course-content.component'
import { PlyrDirective } from '@/app/core/directive/videoPlayr.directive'

import {
  Course,
  LessonResponse,
  MediaResponse,
} from '@/app/core/models/course.model'
import { User } from '@/app/core/models/user.model'
import { getUser } from '@/app/store/authentication/authentication.selector'
import { selectCourse, selectLesson } from '@/app/store/course/course.selector'

// If you use path aliases for environments, keep this import.
// Otherwise, change to 'src/environments/environment'
import { environment } from '@/environments/environment'

// --------------------
// Local player models
// --------------------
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
  selector: 'app-video-player',
  standalone: true,
  imports: [
    CommonModule,
    NgbCollapseModule,
    CourseContentComponent,
    PlyrDirective,
  ],
  templateUrl: './video-player.component.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class VideoPlayerComponent implements OnInit, OnDestroy {
  // UI
  isCollapsed = true

  // State
  course?: Course | null = null
  currentUser!: User | null
  lesson!: LessonResponse | undefined
  player?: PlayerMedia
  uploadsBaseUrl = environment.uploadsBaseUrl

  // Subscriptions
  private destroy$ = new Subject<void>()

  constructor(
    private store: Store,
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    // keep course & user in sync
    this.store
      .select(selectCourse)
      .pipe(takeUntil(this.destroy$))
      .subscribe((course) => (this.course = course))

    this.store
      .select(getUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => (this.currentUser = user))

    // read chId/lsId, select lesson, map to player media
    this.route.paramMap
      .pipe(
        map((pm) => ({
          chId: Number(pm.get('chId')),
          lsId: Number(pm.get('lsId')),
        })),
        filter(
          ({ chId, lsId }) => Number.isFinite(chId) && Number.isFinite(lsId)
        ),
        switchMap(({ chId, lsId }) =>
          this.store.select(selectLesson(chId, lsId))
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((lesson) => {
        this.lesson = lesson
        this.player = this.toPlayerMedia(lesson?.media)
      })
  }

  // --------------------
  // Access control
  // --------------------
  get hasCourseAccess(): boolean | undefined {
    return this.course?.courseData?.students?.includes(this.currentUser?.id!)
  }

  // --------------------
  // Player helpers
  // --------------------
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
    console.log(resolvedUrl)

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

  // --------------------
  // Cleanup
  // --------------------
  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }
}
