import { Component } from '@angular/core'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'
import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'app-payment-canceled',
  standalone: true,
  imports: [FooterComponent, AppMenuComponent, RouterModule],
  templateUrl: './payment-canceled.component.html',
  styleUrl: './payment-canceled.component.scss',
})
export class PaymentCanceledComponent {}
