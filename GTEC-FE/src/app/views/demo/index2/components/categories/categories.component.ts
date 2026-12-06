import { categories } from '@/app/common/constants'
import {
  selectAllCourses,
  selectCoursesByCategory,
} from '@/app/store/course/course.selector'
import { CommonModule } from '@angular/common'
import { Component } from '@angular/core'
import { Store } from '@ngrx/store'
import { map, Observable } from 'rxjs'
import { TinySliderComponent } from '@/app/components/tiny-slider/tiny-slider.component'
import { RouterModule } from '@angular/router'
import { Course } from '@/app/core/models/course.model'
import { isFrench } from '@/environments/environment'

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, RouterModule, TinySliderComponent],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss',
})
export class CategoriesComponent {
  categories = categories
  isFrench = isFrench
  countCache: any

  constructor(private store: Store) {}

  countCoursesByCategory$(categoryKey: string): Observable<number> {
    return this.store
      .select(selectCoursesByCategory(categoryKey))
      .pipe(map((courses: Course[]) => courses.length))
  }

  iconMaskUrl(cat: { image?: string; svg?: string }) {
    const src = cat.svg ?? cat.image ?? ''
    // encode spaces like "Project Management-01.svg"
    return `url("${encodeURI(src)}")`
  }

  categorySliderConfig = {
    items: 4,
    gutter: 16,
    slideBy: 1,
    autoplay: false,
    controls: true,
    nav: false,
    mouseDrag: true,
    loop: true,
    controlsText: [
      '<i class="bi bi-arrow-left"></i>',
      '<i class="bi bi-arrow-right"></i>',
    ],
    responsive: {
      0: {
        items: 1,
      },
      576: {
        items: 2,
      },
      768: {
        items: 4,
      },
      1200: {
        items: 5,
      },
    },
  }
}
