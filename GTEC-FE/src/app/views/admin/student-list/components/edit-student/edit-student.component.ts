import { Component } from '@angular/core'
import { EditProfileComponent } from '@/app/views/student/edit-profile/edit-profile.component'

@Component({
  selector: 'app-edit-student',
  standalone: true,
  imports: [EditProfileComponent],
  templateUrl: './edit-student.component.html',
  styleUrl: './edit-student.component.scss',
})
export class EditStudentComponent {}
