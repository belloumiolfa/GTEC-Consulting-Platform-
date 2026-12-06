import { LogoBoxComponent } from '@/app/components/logo-box/logo-box.component'
import {
  clearAuthError,
  enable,
  resend,
} from '@/app/store/authentication/authentication.actions'
import {
  getError,
  selectAuthLoading,
} from '@/app/store/authentication/authentication.selector'
import { CommonModule } from '@angular/common'
import { Component, inject } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { Store } from '@ngrx/store'
import { Observable } from 'rxjs'

@Component({
  selector: 'app-valid-up',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    LogoBoxComponent,
  ],
  templateUrl: './valid-up.component.html',
  styleUrl: './valid-up.component.scss',
})
export class ValidUpComponent {
  validationForm!: UntypedFormGroup
  submitted: boolean = false
  userId!: number
  public fb = inject(UntypedFormBuilder)
  store = inject(Store)
  loading$!: Observable<boolean>
  error$!: Observable<{ [key: string]: string } | null>

  constructor(private route: ActivatedRoute) {
    this.validationForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    })
  }
  ngOnInit() {
    this.loading$ = this.store.select(selectAuthLoading)
    this.error$ = this.store.select(getError)
    this.validationForm.valueChanges.subscribe(() => {
      this.store.dispatch(clearAuthError())
    })

    this.userId = Number(this.route.snapshot.paramMap.get('id'))
    console.log('User ID from URL:', this.userId)
  }

  get form() {
    return this.validationForm.controls
  }

  onValidate() {
    this.submitted = true
    if (this.validationForm.valid) {
      // Dispatch validateAccount action to verify the code
      this.store.dispatch(
        enable({ id: this.userId, code: this.validationForm.value.code })
      )
    }
  }

  resendCode() {
    // Dispatch resend code action action to verify the code
    this.store.dispatch(resend({ id: this.userId }))
    this.validationForm.valueChanges.subscribe(() => {
      this.store.dispatch(clearAuthError())
    })
  }
}
