import { Route } from '@angular/router'
import { SignInComponent } from './sign-in/sign-in.component'
import { SignUpComponent } from './sign-up/sign-up.component'
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component'
import { ValidUpComponent } from './valid-up/valid-up.component'
import { ResetPasswordComponent } from './reset-password/reset-password.component'

export const AUTH_ROUTES: Route[] = [
  {
    path: 'sign-in',
    component: SignInComponent,
    data: { title: 'Sign In' },
  },
  {
    path: 'sign-up',
    component: SignUpComponent,
    data: { title: 'Sign Up' },
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordComponent,
    data: { title: 'Forgot Password' },
  },
  {
    path: 'reset-password/:token',
    component: ResetPasswordComponent,
    data: { title: 'Rest Password' },
  },
  {
    path: 'validate-account/:id',
    component: ValidUpComponent,
    data: { title: 'Validate Account' },
  },
]
