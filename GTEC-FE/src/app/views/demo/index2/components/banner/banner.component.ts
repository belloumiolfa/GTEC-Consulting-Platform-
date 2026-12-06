import { Component, OnInit, inject } from '@angular/core'
import { LightgalleryModule } from 'lightgallery/angular'
import lgVideo from 'lightgallery/plugins/video'
import { TinySliderComponent } from '@/app/components/tiny-slider/tiny-slider.component'
import { TinySliderSettings } from 'tiny-slider'
import { SettingsServiceService } from '@/app/core/service/settings-service.service'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'index2-banner',
  standalone: true,
  imports: [CommonModule, LightgalleryModule, TinySliderComponent],
  templateUrl: './banner.component.html',
  styleUrls: ['./banner.component.scss'],
})
export class BannerComponent implements OnInit {
  // Lightgallery settings
  settings = {
    counter: false,
    plugins: [lgVideo],
    selector: 'a',
    download: false,
  }

  // Tiny slider config
  sliderConfig: TinySliderSettings = {
    items: 1,
    autoplay: true, // 🔥 enable auto slide
    autoplayTimeout: 3000, // ⏱ 3 seconds per slide
    autoplayHoverPause: true, // ⏸ pause on hover
    autoplayButtonOutput: false, // ❌ hide play/pause button
    controls: true,
    nav: false,
    gutter: 0,
    mouseDrag: true,
    controlsText: [
      '<i class="fas fa-chevron-left"></i>',
      '<i class="fas fa-chevron-right"></i>',
    ],
  }

  // Default local images (used if backend has none)
  private defaultImages: string[] = ['assets/images/bg/03.png']

  // Images used by the slider (always non-empty)
  images: string[] = []

  private settingsService = inject(SettingsServiceService)

  ngOnInit(): void {
    this.loadImages()
  }

  private loadImages(): void {
    this.settingsService.getImages().subscribe({
      next: (res) => {
        const backendImages = res.data ?? []

        // If backend returns images, use them
        // Otherwise, use default local ones
        this.images =
          backendImages.length && backendImages[0]
            ? backendImages
            : this.defaultImages

        console.log('Banner images:', this.images)
      },
      error: (err) => {
        console.error("Erreur lors du chargement des images d'accueil", err)
        // On error, still show defaults
        this.images = this.defaultImages
      },
    })
  }
}
