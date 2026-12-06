import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { Component } from '@angular/core'
import { BannerComponent } from './components/banner/banner.component'
import { ListItemComponent } from './components/list-item/list-item.component'
import { ActionBoxComponent } from './components/action-box/action-box.component'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'
import { selectAcceptedInstructors } from '@/app/store/Instructor/instructor.selector'
import { Store } from '@ngrx/store'
import { loadAcceptedInstructors } from '@/app/store/Instructor/instructor.action'
import { CommonModule } from '@angular/common'
import { getisLoggedIn } from '@/app/store/authentication/authentication.selector'

@Component({
  selector: 'app-instructor-list',
  standalone: true,
  imports: [
    AppMenuComponent,
    BannerComponent,
    ListItemComponent,
    ActionBoxComponent,
    FooterComponent,
    CommonModule,
  ],
  templateUrl: './instructor-list.component.html',
  styles: ``,
})
export class InstructorListComponent {
  instructors$ = this.store.select(selectAcceptedInstructors)
  showsignin!: boolean

  constructor(private store: Store) {
    this.store.dispatch(loadAcceptedInstructors())
    this.store.select(getisLoggedIn).subscribe((result) => {
      this.showsignin = !result
    })
  }
}
