import { AppMenuComponent } from '@/app/components/app-menu/app-menu.components'
import { Component } from '@angular/core'
import { BannerComponent } from './components/banner/banner.component'
import { CartItemsComponent } from './components/cart-items/cart-items.component'
import { CartTotalComponent } from './components/cart-total/cart-total.component'
import { FooterComponent } from '@/app/components/footers/footer/footer.component'
import { ContentComponent } from '../empty-cart/components/content/content.component'
import { BannerComponent as EmptyBannerComponent } from '../empty-cart/components/banner/banner.component'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    AppMenuComponent,
    BannerComponent,
    CartItemsComponent,
    CartTotalComponent,
    FooterComponent,
    ContentComponent,
    EmptyBannerComponent,
    CommonModule,
  ],
  templateUrl: './cart.component.html',
  styles: ``,
})
export class CartComponent {
  total = 0

  // 👇 null = unknown (loading), true/false = resolved
  isCartEmpty: boolean | null = null

  getTotal(total: number): void {
    this.total = total
    this.isCartEmpty = total === 0
  }
}
