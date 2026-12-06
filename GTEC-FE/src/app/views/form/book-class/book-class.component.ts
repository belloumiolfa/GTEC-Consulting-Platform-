import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { Component } from '@angular/core'
import { OnlineFormComponent } from './components/online-form/online-form.component'
import { NgbRatingModule } from '@ng-bootstrap/ng-bootstrap'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'
import { Store } from '@ngrx/store'
import { getisLoggedIn } from '@/app/store/authentication/authentication.selector'

@Component({
  selector: 'app-book-class',
  standalone: true,
  imports: [
    AppMenuComponent,
    OnlineFormComponent,
    NgbRatingModule,
    FooterComponent,
  ],
  templateUrl: './book-class.component.html',
  styles: ``,
})
export class BookClassComponent {
  showsignin!: boolean
  constructor(private store: Store) {
    this.store.select(getisLoggedIn).subscribe((result) => {
      this.showsignin = !result
    })
  }
}
