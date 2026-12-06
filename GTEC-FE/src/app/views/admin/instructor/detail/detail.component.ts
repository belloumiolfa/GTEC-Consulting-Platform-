import { Component, inject } from '@angular/core'
import { PersonalInfoComponent } from './components/personal-info/personal-info.component'
import { StudentChartsComponent } from './components/student-charts/student-charts.component'
import { CoursesListComponent } from './components/courses-list/courses-list.component'
import { Subscription } from 'rxjs'
import { InstructorData } from '@/app/core/models/instructor.model'
import { ActivatedRoute } from '@angular/router'

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [
    PersonalInfoComponent,
    StudentChartsComponent,
    CoursesListComponent,
  ],
  templateUrl: './detail.component.html',
  styles: ``,
})
export class DetailComponent {
  private routeSub!: Subscription
  instructorId!: number | null
  instructor$!: InstructorData | undefined
  private route = inject(ActivatedRoute)

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id')
      this.instructorId = idParam && idParam !== 'null' ? +idParam : null
    })
  }
}
