import { Component, Input } from '@angular/core'
import { CommonModule } from '@angular/common'
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms'
import { Observable } from 'rxjs'

type ErrorMap = { [key: string]: string }

@Component({
  selector: 'app-education',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './education.component.html',
  styleUrls: ['./education.component.scss'],
})
export class EducationComponent {
  @Input() formGroup!: FormGroup
  @Input() submitted = false
  @Input() error$: Observable<ErrorMap | null> | null = null

  constructor(private fb: FormBuilder) {}

  get educationFA(): FormArray<FormGroup> {
    return this.formGroup.get('education') as FormArray<FormGroup>
  }
  onKeywordsChange = (value: string[] | string) => {
    this.formGroup.get('skills')?.setValue(value)
  }

  addEducation(): void {
    this.educationFA.push(
      this.fb.group({
        title: ['', [Validators.required]],
        institute: ['', [Validators.required]],
      })
    )
  }

  removeEducation(i: number): void {
    this.educationFA.removeAt(i)
  }
}
