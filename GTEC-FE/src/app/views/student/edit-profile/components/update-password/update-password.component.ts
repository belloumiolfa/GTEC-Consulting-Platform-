import { ApiErrorBusService } from '@/app/core/helpers/error.interceptor'
import { StudentProfile, Success } from '@/app/core/models/student.model'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { CommonModule } from '@angular/common'
import { ChangeDetectorRef, Component, Input } from '@angular/core'
import {
  Validators,
  FormBuilder,
  ReactiveFormsModule,
  FormsModule,
  UntypedFormGroup,
} from '@angular/forms'
import { ToastrService } from 'ngx-toastr'
import { catchError, finalize, Observable, throwError } from 'rxjs'

@Component({
  selector: 'profile-update-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './update-password.component.html',
  styles: ``,
})
export class UpdatePasswordComponent {
  @Input() userId!: number
  passwordForm!: UntypedFormGroup
  passwordType = true
  loading = false
  submitted = false
  //error$!: Observable<{ [key: string]: string } | null>
  formSavedSuccessfully = false
  student: StudentProfile | undefined
  error$!: Observable<Record<string, string> | null>

  showOld = false
  showNew = false
  showConfirm = false

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private errorBus: ApiErrorBusService,
    private toastr: ToastrService,
    private studentService: StudentService
  ) {}

  private initForm(): void {
    this.passwordForm = this.fb.group({
      oldPassword: ['', [Validators.required]],
      password: ['', [Validators.required]],
      confirmPassword: ['', [Validators.required]],
    })
  }
  private watchFormChanges(): void {
    this.passwordForm.valueChanges.subscribe(() => {
      if (this.formSavedSuccessfully) {
        this.formSavedSuccessfully = false
        this.cdr.detectChanges()
      }
    })
  }

  ngOnInit(): void {
    this.error$ = this.errorBus.errors$
    this.initForm()
    this.watchFormChanges()
  }

  get form() {
    return this.passwordForm.controls
  }

  showPassword() {
    this.passwordType = !this.passwordType
  }

  onSubmit() {
    this.errorBus.clear()
    this.submitted = true
    this.loading = true
    const payload = this.passwordForm.value

    this.studentService
      .updatePassword(payload)
      .pipe(
        // Let the interceptor publish field errors to errorBus; just rethrow to hit `error` below
        catchError((err) => throwError(() => err)),
        finalize(() => {
          this.loading = false
          this.cdr.markForCheck()
        })
      )
      .subscribe((res: Success<void>) => {
        this.toastr.success(res?.message || 'Mot de passe mis à jour')
        this.passwordForm.reset()
        this.submitted = false
      })
  }
}
