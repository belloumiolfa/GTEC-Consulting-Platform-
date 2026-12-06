import { CommonModule } from '@angular/common'
import { Component, Input } from '@angular/core'
import { MenuItemComponent } from './horizontal-menu-item.component'
import type { MenuItemType } from '../../../common/menu-items'
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap'
import { RouterLink } from '@angular/router'

@Component({
  selector: 'horizontal-menu-item-with-children',
  standalone: true,
  imports: [CommonModule, MenuItemComponent, NgbDropdownModule, RouterLink],
  styles: `
    :host(horizontal-menu-item-with-children) {
      display: contents;
    }
  `,
  template: `
    <li
      ngbDropdown
      #d="ngbDropdown"
      [autoClose]="'outside'"
      [class]="itemClassName"
      (mouseenter)="d.open()"
      (mouseleave)="d.close()"
    >
      <!-- CLICKABLE ITEM -->
      <a
        [routerLink]="item.link"
        [class]="linkClassName"
        class="d-flex align-items-center"
      >
        @if (showIcon) {
          <i class="{{ item.icon }} me-2"></i>
        }
        {{ item.title }}
      </a>

      <!-- DROPDOWN (HOVER ONLY) -->
      <ul
        ngbDropdownMenu
        class="dropdown-menu {{ ulClassName }}"
        data-bs-popper="none"
      >
        @for (subitem of item.subItems; track $index) {
          @if (subitem.subItems) {
            <horizontal-menu-item-with-children
              [item]="subitem"
              [activeMenuItems]="activeMenuItems"
              [itemClassName]="'dropdown-submenu dropend'"
              [ulClassName]="'dropdown-menu-start'"
              [linkClassName]="
                'dropdown-item dropdown-toggle' + getActiveClass(subitem)
              "
            />
          } @else {
            <horizontal-menu-item
              [item]="subitem"
              [level]="level + 1"
              [linkClassName]="'dropdown-item' + getActiveClass(subitem)"
            />
          }
        }
      </ul>
    </li>
  `,
})
export class MenuItemWithChildrenComponent {
  @Input() item!: MenuItemType
  @Input() activeMenuItems?: string[]
  @Input() itemClassName?: string
  @Input() linkClassName?: string
  @Input() ulClassName?: string
  @Input() level!: number
  @Input() showIcon!: boolean

  getActiveClass(item: MenuItemType) {
    return this.activeMenuItems && this.activeMenuItems.includes(item.key)
      ? ' active'
      : ''
  }

  onClick() {
    console.log(
      'click formation *************************************************** '
    )
  }
}
