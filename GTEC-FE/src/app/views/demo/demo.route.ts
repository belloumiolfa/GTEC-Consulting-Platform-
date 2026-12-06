import { Route } from '@angular/router'
import { Index2Component } from './index2/index2.component'

export const DEMO_ROUTES: Route[] = [
  {
    path: 'main',
    component: Index2Component,
    data: { title: 'Home - GTEC Consulting ' },
  },
]
