import { Success } from '@/app/core/models/auth.model'
import { requestInstructor } from '@/app/store/Instructor/instructor.action'
import { CommonModule } from '@angular/common'
import { ChangeDetectorRef, Component, inject } from '@angular/core'
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms'
import { Router } from '@angular/router'
import { Store } from '@ngrx/store'
import { Observable } from 'rxjs'

@Component({
  selector: 'app-request-form',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './request-form.component.html',
  styleUrl: './request-form.component.scss',
})
export class RequestFormComponent {
  public fb = inject(UntypedFormBuilder)
  store = inject(Store)
  requestForm!: UntypedFormGroup
  submitted: boolean = false
  loading$!: Observable<boolean>
  createSuccess$!: Observable<Success | null | undefined>
  error$!: Observable<{ [key: string]: string } | null>

  constructor() {
    this.requestForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      profession: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^(\+?\d{7,15})$/)]],
      resume: ['', Validators.required],
    })
  }
  get form() {
    return this.requestForm.controls
  }

  onSubmit() {
    this.submitted = true
    if (!this.requestForm.invalid) {
      this.store.dispatch(
        requestInstructor({ request: this.requestForm.value })
      )
    }
  }
}
