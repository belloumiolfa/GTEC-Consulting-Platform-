import { ApiErrorBusService } from '@/app/core/helpers/error.interceptor'
import { Success } from '@/app/core/models/auth.model'
import { StudentProfile } from '@/app/core/models/student.model'
import { AuthService } from '@/app/core/service/auth-service.service'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { CommonModule } from '@angular/common'
import { ChangeDetectorRef, Component, inject } from '@angular/core'
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  Validators,
  type UntypedFormGroup,
} from '@angular/forms'
import { ActivatedRoute } from '@angular/router'
import { ToastrService } from 'ngx-toastr'
import { catchError, finalize, Observable, of } from 'rxjs'

@Component({
  selector: 'book-online-form',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './online-form.component.html',
  styles: ``,
})
export class OnlineFormComponent {
  onlineFrom!: UntypedFormGroup

  private fb = inject(FormBuilder)
  private toastr = inject(ToastrService)
  private errorBus = inject(ApiErrorBusService)
  private cdr = inject(ChangeDetectorRef)
  private authService = inject(AuthService)
  loading = false
  submitted = false
  formSavedSuccessfully = false

  // stream from your interceptor/bus
  error$!: Observable<Record<string, string> | null>

  private watchFormChanges(): void {
    this.onlineFrom.valueChanges.subscribe(() => {
      if (this.formSavedSuccessfully) {
        this.formSavedSuccessfully = false
        this.cdr.detectChanges()
      }
      // this.errorBus.clearFieldErrors(); // if you have such a helper
    })
  }
  private initForm(): void {
    this.onlineFrom = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      description: ['', [Validators.required]],
    })
  }
  get f() {
    return this.onlineFrom.controls as any
  }

  ngOnInit(): void {
    this.error$ = this.errorBus.errors$ // <— init error stream
    this.initForm()
    this.watchFormChanges()
  }

  get form() {
    return this.onlineFrom.controls
  }

  onSubmit() {
    this.submitted = true
    this.errorBus.clear()
    this.loading = true
    console.log(this.onlineFrom.value)

    this.authService
      .askForCourse(this.onlineFrom.value)
      .pipe(
        catchError((err) => {
          // interceptor shows field errors/toasts
          return of(null)
        }),
        finalize(() => {
          this.loading = false
          this.cdr.markForCheck()
        })
      )
      .subscribe((res: Success | null) => {
        if (!res) return

        this.toastr.success(res.message || 'Demande est envoyée')
        // re-patch with canonical backend values

        this.formSavedSuccessfully = true
        this.cdr.markForCheck()
      })
  }
}
