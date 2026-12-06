import { Component } from '@angular/core'
import { CourseInfoComponent } from './components/course-info/course-info.component'
import { ChartsComponent } from './components/charts/charts.component'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { Course } from '@/app/core/models/course.model'
import { Store } from '@ngrx/store'
import { map, Subscription } from 'rxjs'
import { selectAllCourses } from '@/app/store/course/course.selector'
import { ListCardComponent } from '../../student-list/components/list-card/list-card.component'

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [
    CourseInfoComponent,
    ChartsComponent,
    RouterLink,
    ListCardComponent,
  ],
  templateUrl: './detail.component.html',
  styles: ``,
})
export class DetailComponent {
  course?: Course | null | undefined
  private subscription?: Subscription

  constructor(
    private store: Store,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id')

      // can change with get course by id
      this.subscription = this.store
        .select(selectAllCourses)
        .pipe(map((courses) => courses.find((c) => c.id === +idParam!) || null))
        .subscribe((course) => {
          this.course = course
        })
    })
  }
  ngOnDestroy(): void {
    this.subscription?.unsubscribe()
  }
}
