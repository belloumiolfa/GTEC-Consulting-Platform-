import { Component } from '@angular/core'
import { environment } from '@/environments/environment'
import { Course } from '@/app/core/models/course.model'
import { Store } from '@ngrx/store'
import { selectAllCourses } from '@/app/store/course/course.selector'
import { RouterModule } from '@angular/router'
import { CommonModule } from '@angular/common'
import { CourseCardComponent } from '@/app/views/course/course-card/course-card.component'

@Component({
  selector: 'index2-trending-course',
  standalone: true,
  imports: [RouterModule, CommonModule, CourseCardComponent],
  templateUrl: './trending-course.component.html',
  styles: ``,
})
export class TrendingCourseComponent {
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
      console.log(response)

      this.courses$ =
        response.filter((c) => c.courseData?.featured === true) ?? []
    })
  }
}
