import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { Component } from '@angular/core'
import { BannerComponent } from './components/banner/banner.component'
import { PersonalDetailComponent } from './components/personal-detail/personal-detail.component'
import { OrderSummaryComponent } from './components/order-summary/order-summary.component'
import { PaymentMethodComponent } from './components/payment-method/payment-method.component'
import { NgbAlertModule } from '@ng-bootstrap/ng-bootstrap'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'
import { Store } from '@ngrx/store'
import {
  getisLoggedIn,
  getUser,
} from '@/app/store/authentication/authentication.selector'
import { User } from '@/app/core/models/user.model'

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    AppMenuComponent,
    BannerComponent,
    PersonalDetailComponent,
    OrderSummaryComponent,
    NgbAlertModule,
    FooterComponent,
    PaymentMethodComponent,
  ],
  templateUrl: './checkout.component.html',
  styles: ``,
})
export class CheckoutComponent {
  showAlert = false
  currentUser!: User | null

  constructor(private store: Store) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.

    this.store.select(getisLoggedIn).subscribe((logged) => {
      this.showAlert = !logged
    })
  }
}
