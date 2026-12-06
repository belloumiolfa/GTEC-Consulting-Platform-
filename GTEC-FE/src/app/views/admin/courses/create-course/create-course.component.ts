import { StepperDirective } from '@/app/core/directive/stepper.directive'
import { Component, inject } from '@angular/core'
import { AdditionalInfoComponent } from './components/additional-info/additional-info.component'
import { CourseDetailComponent } from './components/course-detail/course-detail.component'
import { CourseMediaComponent } from './components/course-media/course-media.component'
import { CurriculumComponent } from './components/curriculum/curriculum.component'
import { ActivatedRoute } from '@angular/router'
import { loadCourseById } from '@/app/store/course/course.actions'
import { Store } from '@ngrx/store'
@Component({
  selector: 'app-create-course',
  standalone: true,
  imports: [
    AdditionalInfoComponent,
    CourseDetailComponent,
    CourseMediaComponent,
    CurriculumComponent,
    StepperDirective,
  ],
  templateUrl: './create-course.component.html',
  styles: ``,
})
export class CreateCourseComponent {
  courseId!: number | null
  store = inject(Store)

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id')
      this.courseId = idParam && idParam !== 'null' ? +idParam : null

      // Now courseId is either a number or null
      if (this.courseId && this.courseId !== null) {
        // dispatch action to load course by ID
        this.store.dispatch(loadCourseById({ courseId: this.courseId }))
      }
    })
  }
}
