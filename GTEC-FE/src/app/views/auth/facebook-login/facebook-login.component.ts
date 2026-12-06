import { facebook } from '@/app/store/authentication/authentication.actions'
import {
  FacebookLoginProvider,
  SocialAuthService,
  SocialLoginModule,
  SocialUser,
} from '@abacritt/angularx-social-login'
import { Component, inject } from '@angular/core'
import { Store } from '@ngrx/store'

@Component({
  selector: 'app-facebook-login',
  standalone: true,
  imports: [SocialLoginModule],
  templateUrl: './facebook-login.component.html',
  styleUrl: './facebook-login.component.scss',
})
export class FacebookLoginComponent {
  store = inject(Store)
  loading = false
  error: string | null = null

  constructor(private social: SocialAuthService) {}

  signInWithFacebook(): void {
    this.error = null
    this.loading = true

    this.social
      .signIn(FacebookLoginProvider.PROVIDER_ID)
      .then((user: SocialUser) => {
        if (!user || !user.authToken) {
          throw new Error('No Facebook access token returned.')
        }

        this.store.dispatch(facebook({ token: user.authToken }))
        this.loading = false
      })
      .catch((err) => {
        console.error(err)
        this.error = 'Facebook sign-in failed.'
        this.loading = false
      })
  }
}
