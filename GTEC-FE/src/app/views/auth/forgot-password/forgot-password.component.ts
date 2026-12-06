import {
  clearAuthError,
  forgetPassword,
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
import { Store } from '@ngrx/store'
import { Observable } from 'rxjs'

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './forgot-password.component.html',
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class ForgotPasswordComponent {
  public fb = inject(UntypedFormBuilder)

  passwordForm!: UntypedFormGroup
  submitted: boolean = false
  passwordType: boolean = true
  loading$!: Observable<boolean>
  error$!: Observable<{ [key: string]: string } | null>
  store = inject(Store)

  constructor() {
    this.passwordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    })
  }

  ngOnInit() {
    this.loading$ = this.store.select(selectAuthLoading)
    this.error$ = this.store.select(getError)
    this.passwordForm.valueChanges.subscribe(() => {
      this.store.dispatch(clearAuthError())
    })
  }

  get form() {
    return this.passwordForm.controls
  }

  onForget() {
    this.submitted = true
    if (this.passwordForm.valid) {
      const email = this.form['email'].value

      // Forget Api
      this.store.dispatch(forgetPassword({ email: email }))
    }
  }

  changeType() {
    this.passwordType = !this.passwordType
  }
}
