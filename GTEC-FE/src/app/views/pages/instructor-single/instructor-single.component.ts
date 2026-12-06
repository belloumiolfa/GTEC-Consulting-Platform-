import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { Component, inject } from '@angular/core'
import { InfoComponent } from './components/info/info.component'
import { LeftSidebarComponent } from './components/left-sidebar/left-sidebar.component'
import { CounterComponent } from './components/counter/counter.component'
import { CoursesListComponent } from './components/courses-list/courses-list.component'
import { RelatedInstructorComponent } from './components/related-instructor/related-instructor.component'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'
import { Subscription } from 'rxjs'
import { InstructorData } from '@/app/core/models/instructor.model'
import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import { environment } from '@/environments/environment'
import { ActivatedRoute } from '@angular/router'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-instructor-single',
  standalone: true,
  imports: [
    AppMenuComponent,
    LeftSidebarComponent,
    InfoComponent,
    CounterComponent,
    CoursesListComponent,
    FooterComponent,
    CommonModule,
  ],
  templateUrl: './instructor-single.component.html',
  styles: ``,
})
export class InstructorSingleComponent {
  private routeSub!: Subscription
  instructorId!: number | null
  instructor$!: InstructorData | undefined
  private route = inject(ActivatedRoute)
  private instructorService = inject(InstructorServiceService)

  private loadInstructorFromRoute(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id')
      this.instructorId = idParam && idParam !== 'null' ? +idParam : null

      if (this.instructorId) {
        this.instructorService
          .getAcceptedInstructorById(this.instructorId)
          .subscribe({
            next: (res) => {
              this.instructor$ = res.data
              console.log(res.data)
            },
            error: (err) => {
              console.error('Failed to fetch instructor', err)
            },
          })
      }
    })
  }

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.loadInstructorFromRoute()
  }
}
