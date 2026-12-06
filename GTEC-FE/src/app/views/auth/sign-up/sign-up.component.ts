import { Component, inject } from '@angular/core'
import { RouterLink } from '@angular/router'
import { LogoBoxComponent } from '../../../components/logo-box/logo-box.component'
import {
  AbstractControl,
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms'
import { Store } from '@ngrx/store'
import { CommonModule } from '@angular/common'
import {
  debounceTime,
  distinctUntilChanged,
  Observable,
  Subscription,
} from 'rxjs'
import {
  getError,
  selectAuthLoading,
} from '@/app/store/authentication/authentication.selector'
import {
  clearAuthError,
  register,
} from '@/app/store/authentication/authentication.actions'
import { GoogleLoginComponent } from '../google-login/google-login.component'
import { FacebookLoginComponent } from '../facebook-login/facebook-login.component'

@Component({
  selector: 'app-sign-up',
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
  templateUrl: './sign-up.component.html',
  styles: ``,
})
export class SignUpComponent {
  signupForm!: UntypedFormGroup
  submitted: boolean = false
  passwordType: boolean = true
  public fb = inject(UntypedFormBuilder)
  store = inject(Store)
  loading$!: Observable<boolean>
  error$!: Observable<{ [key: string]: string } | null>
  DEFAULT_CC = '+216' // Tunisia; set from config/user if you have it
  private subs = new Subscription()

  constructor() {
    this.signupForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      phone: ['', [Validators.required, this.e164Validator()]],

      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      confirmPassword: ['', [Validators.required]],
      terms: [false, Validators.requiredTrue],
    })
  }

  get form() {
    return this.signupForm.controls
  }

  // Validator: require either correct E.164 or (after normalization above) it will be E.164
  private e164Validator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const v = (control.value ?? '').toString()

      // Must start with '+' and be E.164 compliant
      if (/^\+[1-9]\d{6,14}$/.test(v)) return null

      // If they forgot the '+', surface a specific error
      if (!v.startsWith('+')) return { missingPrefix: true }

      // Otherwise it has '+' but is malformed
      return { e164: true }
    }
  }

  phoneInit() {
    const phoneCtrl = this.signupForm.get('phone')!

    // Clean spaces/dashes as user types (but DO NOT add prefix)
    this.subs.add(
      phoneCtrl.valueChanges
        .pipe(debounceTime(120), distinctUntilChanged())
        .subscribe((raw) => {
          if (raw == null) return
          const cleaned = String(raw).replace(/[\s-]/g, '')
          if (cleaned !== raw) {
            phoneCtrl.setValue(cleaned, { emitEvent: false })
          }
        })
    )
  }

  ngOnInit() {
    this.loading$ = this.store.select(selectAuthLoading)
    this.error$ = this.store.select(getError)
    this.signupForm.valueChanges.subscribe(() => {
      this.store.dispatch(clearAuthError())
    })
    this.phoneInit()
  }

  onSignUp(event?: Event) {
    event?.preventDefault()
    this.submitted = true
    if (this.signupForm.valid) {
      const registerData = this.signupForm.value
      console.log(registerData)

      // register Api

      /**
        {
          "firstName": "olfa",
          "lastName": "belloumi",
          "phone": "+21658198759",
          "email": "olfabelloumi9@gmail.com",
          "password": "58198759Ho!!",
          "confirmPassword": "58198759Ho!!",
          "terms": true
        }

       */

      this.store.dispatch(register(registerData))
    }
  }

  changeType() {
    this.passwordType = !this.passwordType
  }
  ngOnDestroy(): void {
    this.subs.unsubscribe()
  }
}
