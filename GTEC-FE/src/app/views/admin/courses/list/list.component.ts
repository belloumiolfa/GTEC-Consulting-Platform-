import { Component } from '@angular/core'
import { CourseStateComponent } from './compoents/course-state/course-state.component'
import { CourseListComponent } from './compoents/course-list/course-list.component'
import { RouterLink } from '@angular/router'
import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { Course, Success } from '@/app/core/models/course.model'
import { Store } from '@ngrx/store'
import { selectAllCourses } from '@/app/store/course/course.selector'
import { Observable } from 'rxjs'
import { loadCourses } from '@/app/store/course/course.actions'
import { StatisticServicecService } from '@/app/core/service/statistic-servicec.service'
import {
  CourseStat,
  DashboardResponse,
} from '@/app/core/models/stratistic.model'

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CourseStateComponent, CourseListComponent, RouterLink],
  templateUrl: './list.component.html',
  styles: ``,
})
export class ListComponent {
  courses$!: Course[]

  constructor(
    private store: Store,
    private statisticsService: StatisticServicecService
  ) {
    // Because of the fake deadlines, I posted this controller here to be utilized in the showcase without login access.
    // I realize it's not best solution, but it's the necessity of blindly following the boss.

    this.store.dispatch(loadCourses())
  }

  ngOnInit(): void {
    this.store.select(selectAllCourses).subscribe((response) => {
      this.courses$ = response ?? []
    })
    this.loadDashboard()
  }

  courseStat!: CourseStat
  loading = true

  private loadDashboard(): void {
    this.statisticsService.getCourseStatistic().subscribe({
      next: (data) => {
        this.courseStat = data
        this.loading = false
      },
      error: (err) => {
        console.error('Dashboard load failed', err)
        this.loading = false
      },
    })
  }
}
