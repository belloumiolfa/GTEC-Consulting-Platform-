import { Component } from '@angular/core'
import { EarningStateComponent } from './components/earning-state/earning-state.component'
import { InvoiceHistoryComponent } from './components/invoice-history/invoice-history.component'
import { PaymentServiceService } from '@/app/core/service/payment-service.service'

@Component({
  selector: 'app-earning',
  standalone: true,
  imports: [EarningStateComponent, InvoiceHistoryComponent],
  templateUrl: './earning.component.html',
  styles: ``,
})
export class EarningComponent {
  billingList: any[] = []

  constructor(private paymentService: PaymentServiceService) {}

  ngOnInit(): void {
    this.paymentService.getPaymentList().subscribe((res) => {
      this.billingList = res // 🔥 THIS was missing
      console.log('Payment List:', this.billingList)
    })
  }
}
