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
  selector: 'app-experience',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './experience.component.html',
  styleUrls: ['./experience.component.scss'],
})
export class ExperienceComponent {
  @Input() formGroup!: FormGroup
  @Input() submitted = false
  @Input() error$: Observable<ErrorMap | null> | null = null

  constructor(private fb: FormBuilder) {}

  get experienceFA(): FormArray<FormGroup> {
    return this.formGroup.get('experience') as FormArray<FormGroup>
  }

  addExperience(): void {
    this.experienceFA.push(
      this.fb.group({
        title: ['', [Validators.required]],
        company: ['', [Validators.required]],
        years: [''],
      })
    )
  }

  removeExperience(i: number): void {
    this.experienceFA.removeAt(i)
  }
}
