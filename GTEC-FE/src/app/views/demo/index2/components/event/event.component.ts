import { Component } from '@angular/core'
import { EventsList } from '../../data'
import { TinySliderComponent } from '@/app/components/tiny-slider/tiny-slider.component'
import type { TinySliderSettings } from 'tiny-slider'
import { Course } from '@/app/core/models/course.model'
import { selectAllCourses } from '@/app/store/course/course.selector'
import { environment } from '@/environments/environment'
import { Store } from '@ngrx/store'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { CourseCardComponent } from '@/app/views/course/course-card/course-card.component'

@Component({
  selector: 'index2-event',
  standalone: true,
  imports: [
    TinySliderComponent,
    CommonModule,
    RouterModule,
    CourseCardComponent,
  ],
  templateUrl: './event.component.html',
  styles: ``,
})
export class EventComponent {
  events = EventsList

  sliderConfig: TinySliderSettings = {
    autoplay: false,
    arrowKeys: true,
    controls: true,
    controlsText: [
      '<i class="fas fa-chevron-left"></i>',
      '<i class="fas fa-chevron-right"></i>',
    ],
    items: 3,
    gutter: 25,
    responsive: {
      0: {
        items: 1,
      },
      576: {
        items: 1,
      },
      768: {
        items: 2,
      },
      992: {
        items: 3,
      },
    },
  }
  courses$!: Course[]
  baseUrl = environment.uploadsBaseUrl
  currency = environment.currency

  courseImageUrl(course: Course | null | undefined): string | null {
    if (course?.mediaList?.length! > 0) {
      const imageMedia = course?.mediaList!.find((m) => m.type === 'image')
      return imageMedia ? this.baseUrl + imageMedia.url : null
    }
    return null
  }

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.store.select(selectAllCourses).subscribe((response) => {
      this.courses$ =
        response
          .filter((c) => c.courseData?.future === true)
          .filter((c) => {
            const startDate = c.courseData?.startDate
              ? new Date(c.courseData.startDate)
              : null

            return (
              c.courseData?.future === true &&
              startDate !== null &&
              startDate.getTime() > new Date().getTime()
            )
          })
          .sort((a, b) => {
            const da = new Date(a.courseData!.startDate!).getTime()
            const db = new Date(b.courseData!.startDate!).getTime()
            return da - db
          }) ?? []
    })
  }
}
