import { Component, Input } from '@angular/core'
import { CountUpModule } from 'ngx-countup'

@Component({
  selector: 'single-counter',
  standalone: true,
  imports: [CountUpModule],
  templateUrl: './counter.component.html',
  styles: ``,
})
export class CounterComponent {
  @Input() students!: number | undefined
  @Input() courses!: number | undefined
  @Input() experience!: number | undefined
}
