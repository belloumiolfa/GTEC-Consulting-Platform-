import { Component, Input } from '@angular/core'
import type { TinySliderSettings } from 'tiny-slider'
import { TinySliderComponent } from '../tiny-slider/tiny-slider.component'

@Component({
  selector: 'app-client-slider',
  standalone: true,
  imports: [TinySliderComponent],
  templateUrl: './client-slider.component.html',
  styles: ``,
})
export class ClientSliderComponent {
  @Input() imageClass!: string

  clientList = [
    {
      image: 'assets/images/Societe/apple.svg',
    },
    {
      image: 'assets/images/Societe/Adobe.svg',
    },
    {
      image: 'assets/images/Societe/Alphabet.svg',
    },

    {
      image: 'assets/images/Societe/Meta.svg',
    },
    {
      image: 'assets/images/Societe/Microsoft.svg',
    },
    {
      image: 'assets/images/Societe/Cisco.svg',
    },
    {
      image: 'assets/images/Societe/Oracle.svg',
    },
    {
      image: 'assets/images/Societe/SAP.svg',
    },
  ]

  sliderConfig: TinySliderSettings = {
    autoplay: true,
    arrowKeys: false,
    gutter: 80,
    items: 6,
    responsive: {
      0: {
        items: 2,
      },
      576: {
        items: 3,
      },
      768: {
        items: 4,
      },
      992: {
        items: 5,
      },
      1200: {
        items: 6,
      },
    },
  }
}
