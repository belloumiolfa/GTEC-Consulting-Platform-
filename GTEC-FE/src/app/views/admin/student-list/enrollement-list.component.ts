import { Component, type OnInit } from '@angular/core'
import { NgbNavModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap'
import { ListCardComponent } from '../student-list/components/list-card/list-card.component'

@Component({
  selector: 'app-enrollement-list',
  standalone: true,
  imports: [NgbPaginationModule, NgbNavModule, ListCardComponent],
  templateUrl: './enrollement-list.component.html',
  styles: ``,
})
export class EnrollementListComponent {
  // get enrollement
}
