import { Component, Input, SimpleChanges } from '@angular/core'
import { CourseList } from '../../data'
import { CommonModule } from '@angular/common'
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap'
import { Course } from '@/app/core/models/course.model'
import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import { environment } from '@/environments/environment'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'instructor-detail-courses-list',
  standalone: true,
  imports: [CommonModule, NgbPaginationModule, RouterModule],
  templateUrl: './courses-list.component.html',
  styles: ``,
})
export class CoursesListComponent {
  @Input() instructorId!: number | null
  courses$!: Course[]
  baseUrl = environment.uploadsBaseUrl

  constructor(private instructorService: InstructorServiceService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['instructorId'] && this.instructorId != null) {
      this.fetchCourses(this.instructorId)
    }
  }
  courseImageUrl(course: Course | null | undefined): string | null {
    if (course?.mediaList?.length! > 0) {
      const imageMedia = course?.mediaList!.find((m) => m.type === 'image')
      return imageMedia ? this.baseUrl + imageMedia.url : null
    }
    return null
  }

  private fetchCourses(id: number): void {
    this.instructorService.getInstructorCourses(id).subscribe({
      next: (result: any) => {
        this.courses$ = result?.data
      },
      error: (err) => {
        console.error('Error fetching courses:', err)
      },
    })
  }
}
