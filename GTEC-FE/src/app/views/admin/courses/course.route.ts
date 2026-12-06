import { Route } from '@angular/router'
import { ListComponent } from './list/list.component'
import { CategoryComponent } from './category/category.component'
import { DetailComponent } from './detail/detail.component'
import { CreateCourseComponent } from './create-course/create-course.component'
import { DemandsListComponent } from './demands-list/demands-list.component'

export const COURSES_ROUTES: Route[] = [
  {
    path: 'list',
    component: ListComponent,
    data: { title: 'Admin Course List' },
  },
  {
    path: 'category',
    component: CategoryComponent,
    data: { title: 'Admin Course Category' },
  },
  {
    path: 'detail/:id',
    component: DetailComponent,
    data: { title: 'Admin Course Detail' },
  },
  {
    path: 'create-course/:id',
    component: CreateCourseComponent,
    data: { title: 'Create Course' },
  },
  {
    path: 'demands',
    component: DemandsListComponent,
    data: { title: 'Create Course' },
  },
]
