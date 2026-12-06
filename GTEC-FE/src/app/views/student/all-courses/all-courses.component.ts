import { Component, inject } from '@angular/core'
import { ProductComponent } from '../../course/grid2/components/product/product.component'
import { Course } from '@/app/core/models/course.model'
import { selectAllCourses } from '@/app/store/course/course.selector'
import { ActivatedRoute } from '@angular/router'
import { Store } from '@ngrx/store'
import { categories, languages, levels } from '@/app/common/constants'
import { environment, isFrench } from '@/environments/environment'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
} from '@angular/forms'
import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { CommonModule } from '@angular/common'
import { combineLatest, map } from 'rxjs'
import { Grid2Component } from '../../course/grid2/grid2.component'
import { CoursesComponent } from '../../course/courses/courses.component'

@Component({
  selector: 'app-all-courses',
  standalone: true,
  imports: [
    ProductComponent,
    FormsModule,
    ReactiveFormsModule,
    SelectFormInputDirective,
    CommonModule,
    Grid2Component,
    CoursesComponent,
  ],
  templateUrl: './all-courses.component.html',
  styleUrl: './all-courses.component.scss',
})
export class AllCoursesComponent {
  courses$!: Course[]
  type!: string | null

  categories = categories
  currency = environment.currency
  levels = levels
  isFrench = isFrench
  languages = languages

  public fb = inject(UntypedFormBuilder)
  filters!: UntypedFormGroup

  constructor(
    private route: ActivatedRoute,
    private store: Store
  ) {
    this.filters = this.fb.group({
      category: [''],
      level: [''],
      language: [''],
    })
  }

  applyFilters(): void {
    this.getCourses()

    // normalize selected language(s) to lower-case array
    const selectedLangs = this.filters.value.language

    const cat = this.categories.find(
      (c) => c.key === this.filters.value.category
    )
    const selectedCategory = cat
      ? this.isFrench
        ? cat.label.fr
        : cat.label.en
      : ''

    const def = this.levels.find((l) => l.value === this.filters.value.level)
    const selectedLevel: string = def
      ? this.isFrench
        ? def.label_fr
        : def.label_en
      : ''

    const isProvided = (v: any) =>
      Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== ''

    const filtered = (this.courses$ ?? []).filter((c) => {
      const cd = c?.courseData
      if (!cd) return false

      if (isProvided(selectedCategory) && cd.category !== selectedCategory)
        return false
      if (isProvided(selectedLevel) && cd.level !== selectedLevel) return false

      if (isProvided(selectedLangs)) {
        // If selectedLangs is an array: keep course if it matches ANY of them
        if (Array.isArray(selectedLangs)) {
          if (!selectedLangs.some((l) => cd.languages?.includes(l)))
            return false
        } else {
          if (!cd.languages?.includes(selectedLangs)) return false
        }
      }

      return true
    })

    this.courses$ = filtered
  }

  ngOnInit(): void {
    this.getCourses().subscribe((courses) => {
      this.courses$ = courses
    })
  }

  getCourses() {
    return combineLatest([
      this.route.url,
      this.store.select(selectAllCourses),
    ]).pipe(
      map(([segments, courses]) => {
        const url = segments
          .map((s) => s.path)
          .join('/')
          .toLowerCase()

        const courseType = url.includes('private')
          ? 'PRIVATE'
          : url.includes('company')
            ? 'COMPANY'
            : null

        return courses.filter((c) => {
          const cd = c.courseData
          return cd?.featured && (!courseType || cd.courseType === courseType)
        })
      })
    )
  }
}
