import { Component, inject, signal } from '@angular/core'
import { NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap'
import { GridCardComponent } from './components/grid-card/grid-card.component'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { StudentInfo, Success } from '@/app/core/models/student.model'
import {
  switchMap,
  catchError,
  of,
  startWith,
  map,
  BehaviorSubject,
} from 'rxjs'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [NgbPaginationModule, NgbNavModule, GridCardComponent, CommonModule],
  templateUrl: './student-list.component.html',
  styles: ``,
})
export class StudentListComponent {
  // get all students

  private studentService = inject(StudentService)
  // UI state
  page = signal(1)
  pageSize = signal(12) // cards per page
  refresh$ = new BehaviorSubject<void>(undefined)

  // loading & error states
  loading = signal(false)
  errorMsg = signal<string | null>(null)

  // raw fetch stream
  private studentsRaw$ = this.refresh$.pipe(
    switchMap(() => {
      this.loading.set(true)
      this.errorMsg.set(null)
      return this.studentService.getStudents().pipe(
        catchError((err) => {
          this.errorMsg.set(err?.error?.message ?? 'Failed to load students')
          return of({ code: 500, message: 'error', data: [] } as Success<
            StudentInfo[]
          >)
        }),
        startWith({ code: 0, message: 'loading', data: [] } as Success<
          StudentInfo[]
        >)
      )
    })
  )

  // expose full list + current page slice
  students$ = this.studentsRaw$.pipe(
    map((res) => {
      this.loading.set(false)
      return (res?.data ?? []) as StudentInfo[]
    })
  )

  pagedStudents$ = this.students$.pipe(
    map((list) => {
      console.log(list)

      /*       const start = (this.page() - 1) * this.pageSize()
      return list.slice(start, start + this.pageSize())
 */ return list
    })
  )

  totalCount$ = this.students$.pipe(map((list) => list.length))

  // actions (optimistic refresh)
  onDelete(id: number) {
    this.loading.set(true)
    this.studentService.deleteStudent(id).subscribe({
      next: () => this.refresh$.next(),
      error: (e) => {
        this.loading.set(false)
        this.errorMsg.set(e?.error?.message ?? 'Delete failed')
      },
    })
  }

  onBlock(id: number) {
    this.loading.set(true)
    this.studentService.blockStudent(id).subscribe({
      next: () => this.refresh$.next(),
      error: (e) => {
        this.loading.set(false)
        this.errorMsg.set(e?.error?.message ?? 'Block failed')
      },
    })
  }

  // initial load
  ngOnInit() {
    this.refresh$.next()
  }
}
