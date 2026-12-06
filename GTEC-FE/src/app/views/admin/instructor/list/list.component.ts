import { Component } from '@angular/core'
import { NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap'
import { GridItemsComponent } from './components/grid-items/grid-items.component'
import { RouterModule } from '@angular/router'
import { Store } from '@ngrx/store'
import { loadAcceptedInstructors } from '@/app/store/Instructor/instructor.action'
import { selectAcceptedInstructors } from '@/app/store/Instructor/instructor.selector'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [
    NgbNavModule,
    GridItemsComponent,
    NgbPaginationModule,
    RouterModule,
    CommonModule,
  ],
  templateUrl: './list.component.html',
  styles: ``,
})
export class ListComponent {
  instructors$ = this.store.select(selectAcceptedInstructors)

  constructor(private store: Store) {
    this.store.dispatch(loadAcceptedInstructors())
  }
}
