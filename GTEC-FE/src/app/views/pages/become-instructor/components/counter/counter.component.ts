import { AboutStat } from '@/app/core/models/stratistic.model'
import { StatisticServicecService } from '@/app/core/service/statistic-servicec.service'
import { Component } from '@angular/core'
import { CountUpModule } from 'ngx-countup'

@Component({
  selector: 'become-counter',
  standalone: true,
  imports: [CountUpModule],
  templateUrl: './counter.component.html',
  styles: ``,
})
export class CounterComponent {
  dashboard!: AboutStat
  loading = true

  constructor(private statisticsService: StatisticServicecService) {}

  ngOnInit(): void {
    this.loadDashboard()
  }

  private loadDashboard(): void {
    this.statisticsService.getRecrutmentStatistic().subscribe({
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
