import { LogoBoxComponent } from '@/app/components/logo-box/logo-box.component'
import {
  clearAuthError,
  login,
} from '@/app/store/authentication/authentication.actions'
import {
  getError,
  selectAuthLoading,
} from '@/app/store/authentication/authentication.selector'
import { CommonModule } from '@angular/common'
import { Component, inject, OnInit } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  Validators,
  type UntypedFormGroup,
} from '@angular/forms'
import { RouterLink } from '@angular/router'
import { Store } from '@ngrx/store'
import { debounceTime, Observable } from 'rxjs'
import { GoogleLoginComponent } from '../google-login/google-login.component'
import { FacebookLoginComponent } from '../facebook-login/facebook-login.component'

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    LogoBoxComponent,
    GoogleLoginComponent,
    FacebookLoginComponent,
  ],
  templateUrl: './sign-in.component.html',
  styles: ``,
})
export class SignInComponent implements OnInit {
  public fb = inject(UntypedFormBuilder)

  signinForm!: UntypedFormGroup
  submitted = false
  passwordType = true
  store = inject(Store)
  loading$!: Observable<boolean>
  error$!: Observable<{ [key: string]: string } | null>

  constructor() {
    this.signinForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    })
  }

  get form() {
    return this.signinForm.controls
  }

  ngOnInit() {
    this.loading$ = this.store.select(selectAuthLoading)
    this.error$ = this.store.select(getError)

    this.signinForm.valueChanges
      .pipe(debounceTime(0))
      .subscribe(() => this.store.dispatch(clearAuthError()))
  }

  onLogin(event?: Event) {
    event?.preventDefault()
    this.submitted = true
    if (this.signinForm.valid) {
      const credentials = this.signinForm.value
      this.store.dispatch(login(credentials))
    }
  }

  changeType() {
    this.passwordType = !this.passwordType
  }
}
