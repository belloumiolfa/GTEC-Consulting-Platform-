import { Component, inject, ViewChild } from '@angular/core'
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet,
  type Event,
} from '@angular/router'
import { BackToTopComponent } from './components/back-to-top.component'
import { TitleService } from './core/service/title.service'
import { NgProgressComponent, NgProgressModule } from 'ngx-progressbar'
import { loadCourses } from './store/course/course.actions'
import { Store } from '@ngrx/store'
import { AuthService } from './core/service/auth-service.service'
import { decodeToken, getRolesFromToken } from './core/helpers/token.helper'
import { getCurrentUser } from './store/authentication/authentication.actions'
import { getisLoggedIn } from './store/authentication/authentication.selector'

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, BackToTopComponent, NgProgressModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  @ViewChild(NgProgressComponent) progressBar!: NgProgressComponent

  private router = inject(Router)
  private titleService = inject(TitleService)

  constructor(
    private store: Store,
    private authService: AuthService
  ) {
    this.router.events.subscribe((event: Event) => {
      this.checkRouteChange(event)
    })
  }

  ngOnInit(): void {
    this.titleService.init()
    this.store.dispatch(loadCourses())

    const token = this.authService.session
    this.store.dispatch(
      getCurrentUser({ id: Number(decodeToken(token)?.userId) })
    )
  }

  // show Loader when route change
  checkRouteChange(routerEvent: Event) {
    if (routerEvent instanceof NavigationStart) {
      this.progressBar.start()
    }
    if (
      routerEvent instanceof NavigationEnd ||
      routerEvent instanceof NavigationCancel ||
      routerEvent instanceof NavigationError
    ) {
      setTimeout(() => {
        this.progressBar.complete()
      }, 200)
    }
  }
}
