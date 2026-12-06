import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'

@Component({
  selector: 'empty-cart-banner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './banner.component.html',
  styles: ``,
})
export class BannerComponent {}
