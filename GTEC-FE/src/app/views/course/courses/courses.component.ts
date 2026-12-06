import { categories, languages, levels } from '@/app/common/constants'
import { Course } from '@/app/core/models/course.model'
import { User } from '@/app/core/models/user.model'
import {
  getisLoggedIn,
  getUser,
} from '@/app/store/authentication/authentication.selector'
import { selectAllCourses } from '@/app/store/course/course.selector'
import { environment, isFrench } from '@/environments/environment'
import { Component, inject } from '@angular/core'
import {
  UntypedFormGroup,
  UntypedFormBuilder,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms'
import { ActivatedRoute, RouterModule } from '@angular/router'
import { Store } from '@ngrx/store'
import { combineLatest, map } from 'rxjs'
import { CourseCardComponent } from '../course-card/course-card.component'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [
    CourseCardComponent,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
  ],
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.scss',
})
export class CoursesComponent {
  /* ================== STATIC DATA ================== */
  categories = categories
  levels = levels
  languages = languages
  currency = environment.currency
  isFrench = isFrench

  /* ================== STATE ================== */
  courses: Course[] = []
  filteredCourses: Course[] = []
  showsignin = false
  currentUser!: User | null

  /* ================== FORM ================== */
  filters!: UntypedFormGroup
  private fb = inject(UntypedFormBuilder)

  constructor(
    private route: ActivatedRoute,
    private store: Store
  ) {
    this.filters = this.fb.group({
      category: [''],
      level: [''],
      language: [''],
      courseType: [''], // PRIVATE | COMPANY | ''
    })

    this.store.select(getisLoggedIn).subscribe((logged) => {
      this.showsignin = !logged
    })
  }

  /* ================== INIT ================== */
  ngOnInit(): void {
    this.loadCourses()

    // Auto-filter on change
    this.filters.valueChanges.subscribe(() => {
      this.applyFilters()
    })

    // Category from route
    this.route.paramMap.subscribe((params) => {
      const categoryKey = params.get('categ')
      if (categoryKey) {
        this.filters.patchValue({ category: categoryKey })
      }
    })

    this.store.select(getUser).subscribe((user) => {
      this.currentUser = user
    })
  }

  /* ================== LOAD COURSES ================== */
  loadCourses(): void {
    combineLatest([
      this.route.url.pipe(
        map((segments) =>
          segments
            .map((s) => s.path)
            .join('/')
            .toLowerCase()
        )
      ),
      this.store.select(selectAllCourses),
    ]).subscribe(([_, allCourses]) => {
      this.courses = allCourses ?? []
      this.applyFilters()
    })
  }

  /* ================== FILTER LOGIC ================== */
  applyFilters(): void {
    const { category, level, language, courseType } = this.filters.value

    const categoryLabel = this.getCategoryLabel(category)
    const levelLabel = this.getLevelLabel(level)

    const isProvided = (v: any) =>
      Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== ''

    this.filteredCourses = this.courses.filter((course) => {
      const cd = course?.courseData
      if (!cd) return false

      // Category
      if (isProvided(categoryLabel) && cd.category !== categoryLabel)
        return false

      // Level
      if (isProvided(levelLabel) && cd.level !== levelLabel) return false
      console.log(courseType)
      console.log(cd.courseType)

      // Course Type (PRIVATE / COMPANY)
      if (isProvided(courseType) && cd.courseType !== courseType) return false

      // Language
      if (isProvided(language)) {
        if (Array.isArray(language)) {
          if (!language.some((l) => cd.languages?.includes(l))) return false
        } else {
          if (!cd.languages?.includes(language)) return false
        }
      }

      return true
    })
  }

  /* ================== HELPERS ================== */
  private getCategoryLabel(key: string): string {
    const cat = this.categories.find((c) => c.key === key)
    if (!cat) return ''
    return this.isFrench ? cat.label.fr : cat.label.en
  }

  private getLevelLabel(value: string): string {
    const lvl = this.levels.find((l) => l.value === value)
    if (!lvl) return ''
    return this.isFrench ? lvl.label_fr : lvl.label_en
  }
  private normalizeIds(xs: Array<number | string> | undefined): number[] {
    return Array.isArray(xs)
      ? xs.map((x) => Number(x)).filter((n) => Number.isFinite(n))
      : []
  }

  hasApplied(
    course: Course | null | undefined,
    userId: number | undefined
  ): boolean {
    if (!userId) return false

    // Option A: array of applicant IDs
    const applicantIds = this.normalizeIds(
      (course as any)?.courseData?.appliedStudents
    )
    if (applicantIds.includes(userId)) return true

    // Option B: array of application objects { studentId, status }
    const applications = (course as any)?.courseData?.applications as
      | { studentId: number | string; status?: string }[]
      | undefined

    return Array.isArray(applications)
      ? applications.some(
          (a) =>
            Number(a.studentId) === userId &&
            (!a.status ||
              ['PENDING', 'SUBMITTED', 'PROCESSING'].includes(
                a.status.toUpperCase()
              ))
        )
      : false
  }

  isEnrolled(
    course: Course | null | undefined,
    userId: number | undefined
  ): boolean {
    if (!userId) return false
    const students = this.normalizeIds(course?.courseData?.students as any)
    return students.includes(userId)
  }

  showEnrollButton(course: Course | null | undefined): boolean {
    // if you prefer to hide the button when not logged in, change the next line to: `if (!this.isLoggedIn || !this.user?.id) return false;`
    if (!this.currentUser?.id) return true

    const enrolled = this.isEnrolled(course, this.currentUser.id)
    const applied = this.hasApplied(course, this.currentUser.id)

    return !(enrolled || applied)
  }
}
