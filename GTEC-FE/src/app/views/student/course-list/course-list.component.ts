import { ChangeDetectorRef, Component } from '@angular/core'
import {
  NgbPaginationModule,
  NgbProgressbarModule,
} from '@ng-bootstrap/ng-bootstrap'
import Aos from 'aos'
import { MyCourses } from '../dashboard/data'
import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { ToastrService } from 'ngx-toastr'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { map, filter } from 'rxjs'
import {
  StudentEnrollements,
  StudentInfo,
} from '@/app/core/models/student.model'
import { getUserIdFromToken } from '@/app/core/helpers/token.helper'
import { AuthService } from '@/app/core/service/auth-service.service'
import { environment } from '@/environments/environment'

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [
    NgbPaginationModule,
    NgbProgressbarModule,
    SelectFormInputDirective,
    RouterLink,
  ],
  templateUrl: './course-list.component.html',
  styles: ``,
})
export class CourseListComponent {
  enrollements!: StudentEnrollements[]
  basicUrl = environment.uploadsBaseUrl

  constructor(
    private studentService: StudentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    Aos.init()

    const token = this.authService.session

    this.studentService
      .getStudentEnrollements(Number(getUserIdFromToken(token)))
      .subscribe((result) => {
        this.enrollements = result.data
      })
  }
}
