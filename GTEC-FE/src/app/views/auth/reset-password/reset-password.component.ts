import { resetPassword } from '@/app/store/authentication/authentication.actions'
import { CommonModule } from '@angular/common'
import { Component, inject } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { ActivatedRoute, RouterModule } from '@angular/router'
import { Store } from '@ngrx/store'
import { Observable } from 'rxjs'

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
})
export class ResetPasswordComponent {
  public fb = inject(UntypedFormBuilder)

  passwordForm!: UntypedFormGroup
  submitted: boolean = false
  passwordType: boolean = true
  store = inject(Store)
  loading$!: Observable<boolean>
  error$!: Observable<{ [key: string]: string } | null>
  token!: string

  constructor(private route: ActivatedRoute) {
    this.passwordForm = this.fb.group({
      password: ['', [Validators.required]],
      confirmPassword: ['', [Validators.required]],
    })
    this.token = this.route.snapshot.paramMap.get('token') || ''
    console.log('Token from URL:', this.token)
  }

  get form() {
    return this.passwordForm.controls
  }

  onReset() {
    this.submitted = true
    if (this.passwordForm.valid) {
      const password = this.form['password'].value
      const confirmPassword = this.form['confirmPassword'].value

      // Reset Password Api
      this.store.dispatch(
        resetPassword({
          token: this.token,
          confirmPassword: confirmPassword,
          password: password,
        })
      )
    }
  }

  changeType() {
    this.passwordType = !this.passwordType
  }
}
