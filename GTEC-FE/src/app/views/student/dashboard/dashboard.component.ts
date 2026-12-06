import { Component } from '@angular/core'
import { CounterStateComponent } from './components/counter-state/counter-state.component'
import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { CourseListComponent } from '../course-list/course-list.component'

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CounterStateComponent, CourseListComponent],
  templateUrl: './dashboard.component.html',
  styles: ``,
})
export class DashboardComponent {}
