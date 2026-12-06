import { InstructorData } from '@/app/core/models/instructor.model'
import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, inject } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Subscription } from 'rxjs'

@Component({
  selector: 'instructor-detail-personal-info',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './personal-info.component.html',
  styles: ``,
})
export class PersonalInfoComponent {
  private routeSub!: Subscription
  instructorId!: number | null
  instructor$!: InstructorData | undefined
  private route = inject(ActivatedRoute)
  private instructorService = inject(InstructorServiceService)
  basicUrl = environment.uploadsBaseUrl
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
