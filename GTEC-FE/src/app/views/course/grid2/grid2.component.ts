import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'
import { CommonModule } from '@angular/common'
import { Component } from '@angular/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { RouterModule } from '@angular/router'
import { Store } from '@ngrx/store'
import { BannerComponent } from './components/banner/banner.component'
import { NewsLetterComponent } from './components/news-letter/news-letter.component'
import { getisLoggedIn } from '@/app/store/authentication/authentication.selector'
import { CoursesComponent } from '../courses/courses.component'

@Component({
  selector: 'app-grid2',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    AppMenuComponent,
    BannerComponent,
    NewsLetterComponent,
    FooterComponent,
    CoursesComponent,
  ],
  templateUrl: './grid2.component.html',
})
export class Grid2Component {
  showsignin = false

  constructor(private store: Store) {
    this.store.select(getisLoggedIn).subscribe((logged) => {
      this.showsignin = !logged
    })
  }
}
