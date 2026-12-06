import { Component } from '@angular/core'
import { BookmarkList } from './data'
import {
  NgbPaginationModule,
  NgbRatingModule,
} from '@ng-bootstrap/ng-bootstrap'
import { ProductComponent } from '../../course/grid2/components/product/product.component'
import Aos from 'aos'
import { getUserIdFromToken } from '@/app/core/helpers/token.helper'
import { AuthService } from '@/app/core/service/auth-service.service'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { environment } from '@/environments/environment'
import { Course } from '@/app/core/models/course.model'

@Component({
  selector: 'app-bookmark',
  standalone: true,
  imports: [NgbRatingModule, NgbPaginationModule, ProductComponent],
  templateUrl: './bookmark.component.html',
  styles: ``,
})
export class BookmarkComponent {
  wishlist!: Course[]
  basicUrl = environment.uploadsBaseUrl

  constructor(
    private studentService: StudentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    Aos.init()

    const token = this.authService.session
    console.log(Number(getUserIdFromToken(token)))

    this.studentService
      .listFavoriteCourses(Number(getUserIdFromToken(token)))
      .subscribe((result) => {
        console.log(result)

        this.wishlist = result.data
      })
  }
}
