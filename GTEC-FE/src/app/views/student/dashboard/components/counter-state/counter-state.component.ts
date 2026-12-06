import { User } from '@/app/core/models/user.model'
import { StatisticServicecService } from '@/app/core/service/statistic-servicec.service'
import { getUser } from '@/app/store/authentication/authentication.selector'
import { Component } from '@angular/core'
import { Store } from '@ngrx/store'
import { CountUpModule } from 'ngx-countup'

@Component({
  selector: 'dashboard-counter-state',
  standalone: true,
  imports: [CountUpModule],
  templateUrl: './counter-state.component.html',
  styles: ``,
})
export class CounterStateComponent {
  enrolled = 0
  completed = 0

  currentUser!: User | null

  constructor(
    private store: Store,
    private dashboardService: StatisticServicecService
  ) {
    this.store.select(getUser).subscribe((user) => {
      this.currentUser = user
    })
  }

  ngOnInit(): void {
    const studentId = this.currentUser?.id // get from auth/store

    console.log(studentId)

    this.dashboardService.getStudentStatistic(studentId).subscribe((res) => {
      this.enrolled = res.enrolledCourses
      this.completed = res.completedCourses

      console.log(res)
    })
  }
}
