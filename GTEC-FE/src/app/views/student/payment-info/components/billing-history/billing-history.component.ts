import { Component, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap'
import { PaymentServiceService } from '@/app/core/service/payment-service.service'
import { Store } from '@ngrx/store'
import { getUser } from '@/app/store/authentication/authentication.selector'

@Component({
  selector: 'payment-billing-history',
  standalone: true,
  imports: [CommonModule, NgbTooltipModule],
  templateUrl: './billing-history.component.html',
})
export class BillingHistoryComponent implements OnInit {
  billingList: any[] = []

  constructor(
    private store: Store,
    private paymentService: PaymentServiceService
  ) {}

  ngOnInit(): void {
    this.store.select(getUser).subscribe((user) => {
      if (!user?.id) return

      this.paymentService.getStudentPaymentList(user.id).subscribe((res) => {
        this.billingList = res // 🔥 THIS was missing
      })
    })
  }
}
