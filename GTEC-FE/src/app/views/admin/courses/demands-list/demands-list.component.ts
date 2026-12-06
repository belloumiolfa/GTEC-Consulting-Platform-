import { Demand } from '@/app/core/models/course.model'
import { CourseServiceService } from '@/app/core/service/course-service.service'
import { CommonModule } from '@angular/common'
import { Component } from '@angular/core'

@Component({
  selector: 'app-demands-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './demands-list.component.html',
  styleUrl: './demands-list.component.scss',
})
export class DemandsListComponent {
  demands!: Demand[]
  constructor(private courseService: CourseServiceService) {
    courseService.getDemands().subscribe((result) => {
      this.demands = result.data
      console.log(result.data)
    })
  }
}
