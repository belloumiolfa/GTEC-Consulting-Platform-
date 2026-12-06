import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { CommonModule } from '@angular/common'
import { ChangeDetectorRef, Component, inject } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap'
import { Observable, of, Subject } from 'rxjs'

@Component({
  selector: 'checkout-payment-method',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbAccordionModule,
    SelectFormInputDirective,
  ],
  templateUrl: './payment-method.component.html',
  styles: ``,
})
export class PaymentMethodComponent {
  // ====== FORM ======
  paymentForm!: UntypedFormGroup
  submitted: boolean = false
  formSavedSuccessfully: boolean = false

  // ====== UI STATE ======
  loading$: Observable<boolean> = of(false)
  error$: Observable<{ [key: string]: string } | null> = of(null)

  private fb = inject(UntypedFormBuilder)
  private cdr = inject(ChangeDetectorRef)

  private destroy$ = new Subject<void>()

  constructor() {
    this.paymentForm = this.fb.group({
      cartNum: ['', [Validators.required, Validators.pattern(/^[0-9]{16}$/)]],
      month: ['', [Validators.required, Validators.min(1), Validators.max(12)]],
      year: [
        '',
        [Validators.required, Validators.min(new Date().getFullYear())],
      ],
      code: ['', [Validators.required, Validators.pattern(/^[0-9]{3}$/)]],
      name: ['', Validators.required],
    })
  }

  // ====== GETTERS (same as course form) ======
  get f() {
    return this.paymentForm.controls
  }

  // ====== INIT ======
  ngOnInit(): void {
    this.paymentForm.valueChanges.subscribe(() => {
      // reset saved flag when user edits
      if (this.formSavedSuccessfully) {
        this.formSavedSuccessfully = false
        this.cdr.detectChanges()
      }

      // clear backend errors if needed
      // this.store.dispatch(clearPaymentError())
    })
  }

  // ====== SAVE (same logic style as onSave in course) ======
  onSave(): void {
    this.submitted = true

    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched()
      return
    }

    const payload = {
      ...this.paymentForm.value,
      month: Number(this.paymentForm.value.month),
      year: Number(this.paymentForm.value.year),
    }

    console.log('PAYMENT PAYLOAD = ', payload)

    /*
      TODO:
      - dispatch payment action
      - or call payment service
      Example:
      this.store.dispatch(pay({ payload }))
    */

    // simulate success
    this.formSavedSuccessfully = true
    this.cdr.detectChanges()
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }
}
