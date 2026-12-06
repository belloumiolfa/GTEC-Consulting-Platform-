import { Component, inject } from '@angular/core'
import {
  GoogleLoginProvider,
  SocialAuthService,
  GoogleSigninButtonDirective,
  SocialUser,
} from '@abacritt/angularx-social-login'
import { Observable, Subscription } from 'rxjs'
import { Store } from '@ngrx/store'
import { SocialLoginModule } from '@abacritt/angularx-social-login'
import { google } from '@/app/store/authentication/authentication.actions'

@Component({
  selector: 'app-google-login',
  standalone: true,
  imports: [SocialLoginModule, GoogleSigninButtonDirective],
  templateUrl: './google-login.component.html',
  styleUrl: './google-login.component.scss',
})
export class GoogleLoginComponent {
  store = inject(Store)
  loading$!: Observable<boolean>
  error$!: Observable<{ [key: string]: string } | null>

  private authSub?: Subscription

  constructor(private authService: SocialAuthService) {}

  ngOnInit(): void {
    this.authSub = this.authService.authState.subscribe(
      (user: SocialUser | null) => {
        if (user && user.idToken) {
          console.log('Google user:', user)
          this.store.dispatch(google({ token: user.idToken }))
        }
      }
    )
  }

  ngOnDestroy(): void {
    this.authSub?.unsubscribe()
  }
}
