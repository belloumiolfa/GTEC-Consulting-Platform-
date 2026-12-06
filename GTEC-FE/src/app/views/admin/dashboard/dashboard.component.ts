import { Component } from '@angular/core'
import { CounterComponent } from './components/counter/counter.component'
import { EarningChartComponent } from './components/earning-chart/earning-chart.component'
import { SupportRequestComponent } from './components/support-request/support-request.component'
import { NoticeBoardComponent } from './components/notice-board/notice-board.component'
import { TopInstructorsComponent } from './components/top-instructors/top-instructors.component'
import { TrafficSourcesComponent } from './components/traffic-sources/traffic-sources.component'
import { StatisticServicecService } from '@/app/core/service/statistic-servicec.service'
import { DashboardResponse } from '@/app/core/models/stratistic.model'

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CounterComponent,
    EarningChartComponent,
    SupportRequestComponent,
    NoticeBoardComponent,
    TopInstructorsComponent,
  ],
  templateUrl: './dashboard.component.html',
  styles: ``,
})
export class DashboardComponent {
  dashboard!: DashboardResponse
  loading = true

  constructor(private statisticsService: StatisticServicecService) {}

  ngOnInit(): void {
    this.loadDashboard()
  }

  private loadDashboard(): void {
    this.statisticsService.getStatistic().subscribe({
      next: (data) => {
        this.dashboard = data
        this.loading = false
      },
      error: (err) => {
        console.error('Dashboard load failed', err)
        this.loading = false
      },
    })
  }
}
