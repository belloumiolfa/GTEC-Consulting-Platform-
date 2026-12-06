import { Route } from '@angular/router'
import { ListComponent } from './list/list.component'
import { DetailComponent } from './detail/detail.component'
import { RequestComponent } from './request/request.component'
import { AddInstructorComponent } from './add-instructor/add-instructor.component'

export const INSTRUCTOR_ROUTES: Route[] = [
  {
    path: 'list',
    component: ListComponent,
    data: { title: 'Admin Instructor List' },
  },
  {
    path: 'request',
    component: RequestComponent,
    data: { title: 'Admin Instructor Request' },
  },
  {
    path: 'detail/:id',
    component: DetailComponent,
    data: { title: 'Admin Instructor Detail' },
  },

  {
    path: 'create-instructor/:id',
    component: AddInstructorComponent,
    data: { title: 'Admin Instructor Form' },
  },
]
