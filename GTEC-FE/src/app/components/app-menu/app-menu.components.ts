import { Component, ElementRef, Input, ViewChild } from '@angular/core'
import { CategoryMenuComponent } from './components/category-menu/category-menu.component'
import { DEMO_MENU_ITEMS } from '@/app/common/menu-items'
import { LogoBoxComponent } from '../logo-box/logo-box.component'
import { HorizontalMenuComponent } from './components/horizontal-menu/horizontal-menu.component'
import { CommonModule } from '@angular/common'
import { ProfileMenuComponent } from '../profile-menu/profile-menu.component'
import {
  NgbCollapseModule,
  NgbDropdownModule,
} from '@ng-bootstrap/ng-bootstrap'
import { NotificationComponent } from '../notification/notification.component'
import { CartMenuComponent } from '../cart-menu/cart-menu.component'
import { RouterLink } from '@angular/router'
import { AuthService } from '@/app/core/service/auth-service.service'
import { ThemeSwitcherComponent } from '../theme-switcher/theme-switcher.component'

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CategoryMenuComponent,
    LogoBoxComponent,
    HorizontalMenuComponent,
    CommonModule,
    ProfileMenuComponent,
    NgbDropdownModule,
    NgbCollapseModule,
    NotificationComponent,
    CartMenuComponent,
    RouterLink,
    ThemeSwitcherComponent,
  ],
  templateUrl: './app-menu.component.html',
  styles: `
    :host(app-horizontal-menu) {
      display: contents;
    }
  `,
})
export class AppMenuComponent {
  @Input() showCategory?: boolean
  @Input() showMegaMenu?: boolean
  @Input() showExtraPages: boolean = true
  @Input() SearchWithText?: boolean
  @Input() SearchIcon?: boolean
  @Input() showContact?: boolean
  @Input() showIcon?: boolean
  @Input() showLanguage?: boolean
  @Input() showThemeSwitcher?: boolean
  @Input() showsignin?: boolean
  @Input() showCart?: boolean
  @Input() showNotification?: boolean
  @Input() fullWidth?: boolean = true
  @Input() menuClassName?: string
  @Input() navClassName?: string

  menuItems = DEMO_MENU_ITEMS
  scrollY = 0
  stickyHeight = 0

  isCollapsed = true

  constructor(public authService: AuthService) {
    window.addEventListener('scroll', this.handleScroll, { passive: true })
    this.handleScroll()
  }

  // old
  get showCartForUser(): boolean {
    return this.authService.isStudent()
  }

  // new: decide if cart icon should be shown
  get canShowCartIcon(): boolean {
    // allow parent to force hide with [showCart]="false"
    if (this.showCart === false) return false

    // Not logged in → always show cart
    if (!this.authService.isLoggedIn()) {
      return true
    }

    // Logged in → show only for students
    return this.authService.isStudent()
  }

  handleScroll = () => {
    this.scrollY = window.scrollY
    const stickyNav: any = document.querySelector('.navbar-sticky')
    this.stickyHeight = stickyNav?.offsetHeight
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.handleScroll)
  }
  ngAfterViewInit() {
    this.toggleArrowClass()
    window.addEventListener('resize', () => this.toggleArrowClass())
  }

  @ViewChild('languageBtn') languageBtn!: ElementRef

  toggleArrowClass() {
    const isMobile = window.innerWidth < 992 // Bootstrap lg breakpoint
    const element = this.languageBtn.nativeElement

    if (isMobile) {
      element.classList.add('arrow-none')
    } else {
      element.classList.remove('arrow-none')
    }
  }
}
