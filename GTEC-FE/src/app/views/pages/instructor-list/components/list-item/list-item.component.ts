import { SelectFormInputDirective } from '@/app/core/directive/select-form-input.directive'
import { Component, Input } from '@angular/core'
import { InstructorList } from '../../data'
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap'
import { environment } from '@/environments/environment'
import { InstructorData } from '@/app/core/models/instructor.model'
import { Store } from '@ngrx/store'
import { RouterModule } from '@angular/router'
import { NgIf } from '../../../../../../../node_modules/@angular/common/index'

@Component({
  selector: 'instructor-list-item',
  standalone: true,
  imports: [  NgbPaginationModule, RouterModule],
  templateUrl: './list-item.component.html',
  styles: ``,
})
export class ListItemComponent {
  basicUrl = environment.uploadsBaseUrl

  @Input() instructors!: InstructorData[] | null
  constructor(private store: Store) {}
}
