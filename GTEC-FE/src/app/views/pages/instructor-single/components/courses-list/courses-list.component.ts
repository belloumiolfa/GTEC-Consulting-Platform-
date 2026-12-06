import { Component, Input, SimpleChanges } from '@angular/core'
import { NgbRatingModule } from '@ng-bootstrap/ng-bootstrap'
import { CommonModule } from '@angular/common'
import { ProductComponent } from '@/app/views/course/grid2/components/product/product.component'
import { Course, Success } from '@/app/core/models/course.model'
import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import { CoursesComponent } from '@/app/views/course/courses/courses.component'

@Component({
  selector: 'single-courses-list',
  standalone: true,
  imports: [NgbRatingModule, CommonModule, ProductComponent, CoursesComponent],
  templateUrl: './courses-list.component.html',
  styles: ``,
})
export class CoursesListComponent {
  @Input() instructorId!: number | undefined
  courses$!: Course[]
  constructor(private instructorService: InstructorServiceService) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['instructorId'] && this.instructorId != null) {
      this.fetchCourses(this.instructorId)
    }
  }

  private fetchCourses(id: number): void {
    this.instructorService.getInstructorCourses(id).subscribe({
      next: (result: any) => {
        console.log(result)

        this.courses$ = result?.data
      },
      error: (err) => {
        console.error('Error fetching courses:', err)
      },
    })
  }
}
