import {
  Component,
  EventEmitter,
  Input,
  Output,
  type OnInit,
} from '@angular/core'
import { CommonModule, DecimalPipe } from '@angular/common'
import {
  NgbDropdownModule,
  NgbProgressbarModule,
  NgbTooltipModule,
} from '@ng-bootstrap/ng-bootstrap'
import Aos from 'aos'
import { StudentInfo } from '@/app/core/models/student.model'
import { environment } from '@/environments/environment'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'grid-card',
  standalone: true,
  imports: [
    NgbProgressbarModule,
    NgbDropdownModule,
    NgbTooltipModule,
    CommonModule,
    RouterModule,
  ],
  templateUrl: './grid-card.component.html',
  styles: ``,
})
export class GridCardComponent implements OnInit {
  //students = StudentList
  @Input() students: StudentInfo[] | null = []
  @Output() delete = new EventEmitter<number>()
  @Output() block = new EventEmitter<number>()

  basicUrl = environment.uploadsBaseUrl
  ngOnInit(): void {
    Aos.init()
  }
  onDelete(id: number) {
    this.delete.emit(id)
  }
  onBlock(id: number) {
    this.block.emit(id)
  }
}
