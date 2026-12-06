import { BasicStat } from '@/app/core/models/stratistic.model'
import { Component, Input } from '@angular/core'
import { CountUpModule } from 'ngx-countup'

@Component({
  selector: 'admin-dashboard-counter',
  standalone: true,
  imports: [CountUpModule],
  templateUrl: './counter.component.html',
  styles: ``,
})
export class CounterComponent {
  @Input({ required: true }) stats!: BasicStat | undefined
}
