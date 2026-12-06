import {
  INSTRUCTOR_MENU_ITEMS,
  STUDENT_MENU_ITEMS,
  type MenuItemType,
} from '@/app/common/menu-items'
import { User } from '@/app/core/models/user.model'
import { getUser } from '@/app/store/authentication/authentication.selector'
import { environment } from '@/environments/environment'
import { CommonModule } from '@angular/common'
import { Component, inject, Input } from '@angular/core'
import { RouterModule } from '@angular/router'
import {
  NgbActiveOffcanvas,
  NgbCollapseModule,
} from '@ng-bootstrap/ng-bootstrap'
import { Store } from '@ngrx/store'

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, NgbCollapseModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styles: ``,
})
export class SidebarComponent {
  menuItems!: MenuItemType[]
  @Input() currentRoute!: string
  @Input() layout!: string
  isCollapsed = true

  activeOffcanvas = inject(NgbActiveOffcanvas)
  user!: User | null
  basicUrl = environment.uploadsBaseUrl
  activeMenuItems?: string[]

  constructor(private store: Store) {
    store.select(getUser).subscribe((user) => (this.user = user))
  }
  getActiveClass(item: MenuItemType) {
    return this.activeMenuItems && this.activeMenuItems.includes(item.key)
      ? ' active'
      : ''
  }

  ngOnInit(): void {
    this.store.select(getUser).subscribe((user) => {
      if (this.layout == 'student') {
        this.menuItems = STUDENT_MENU_ITEMS.map((item) =>
          item.key === 'editProfile'
            ? { ...item, link: `/student/edit-profile/${user?.id}` }
            : item
        )
      }
      if (this.layout == 'instructor') {
        this.menuItems = INSTRUCTOR_MENU_ITEMS
      }
    })
  }
}
