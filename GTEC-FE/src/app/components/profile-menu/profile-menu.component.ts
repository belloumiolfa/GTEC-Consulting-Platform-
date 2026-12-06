import { User } from '@/app/core/models/user.model'
import {
  storageThemeKey,
  ThemeModeService,
} from '@/app/core/service/theme-mode.service'
import { logout } from '@/app/store/authentication/authentication.actions'
import {
  getisLoggedIn,
  getUser,
} from '@/app/store/authentication/authentication.selector'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, inject } from '@angular/core'
import { RouterLink } from '@angular/router'
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap'
import { Store } from '@ngrx/store'
import { filter, switchMap } from 'rxjs'

@Component({
  selector: 'app-profile-menu',
  standalone: true,
  imports: [CommonModule, NgbDropdownModule, RouterLink],
  templateUrl: './profile-menu.component.html',
  styles: ``,
})
export class ProfileMenuComponent {
  preferredTheme: string = window.matchMedia('(prefers-color-scheme: dark)')
    .matches
    ? 'dark'
    : 'light'

  getTheme = localStorage.getItem(storageThemeKey)
  mode: string = this.getTheme ? this.getTheme : this.preferredTheme

  public themeModeService = inject(ThemeModeService)
  public store = inject(Store)

  user!: User | null
  basicUrl = environment.uploadsBaseUrl

  constructor() {
    this.store
      .select(getisLoggedIn)
      .pipe(
        filter((isLoggedIn) => isLoggedIn === true),
        switchMap(() => this.store.select(getUser))
      )
      .subscribe((u) => {
        this.user = u
      })
  }

  hasRole(role: string): boolean | undefined {
    return this.user?.roles?.includes(role)
  }

  changeTheme(mode: 'light' | 'dark' | 'auto') {
    this.mode = mode
    this.themeModeService.updateTheme(mode)
  }

  logout() {
    this.store.dispatch(logout())
  }
}
