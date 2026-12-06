import { CommonModule } from '@angular/common'
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  inject,
} from '@angular/core'
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms'
import { Observable, of } from 'rxjs'
import { catchError, finalize, switchMap, filter, map } from 'rxjs/operators'
import { ToastrService } from 'ngx-toastr'
import { ActivatedRoute } from '@angular/router'

import { ApiErrorBusService } from '@/app/core/helpers/error.interceptor'
import { StudentService } from '@/app/core/service/studednt-service.service'
import { StudentProfile, Success } from '@/app/core/models/student.model'
import { UploadPhotoComponent } from '@/app/views/admin/instructor/add-instructor/components/upload-photo/upload-photo.component'

@Component({
  selector: 'profile-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    UploadPhotoComponent,
  ],
  templateUrl: './profile-detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileDetailComponent implements OnInit, OnChanges {
  @Input() student!: StudentProfile | null | undefined // optional preload from parent

  private fb = inject(FormBuilder)
  private studentService = inject(StudentService)
  private toastr = inject(ToastrService)
  private errorBus = inject(ApiErrorBusService)
  private cdr = inject(ChangeDetectorRef)
  private route = inject(ActivatedRoute)

  profileForm!: FormGroup
  loading = false
  submitted = false
  formSavedSuccessfully = false

  // stream from your interceptor/bus
  error$!: Observable<Record<string, string> | null>

  ngOnInit(): void {
    this.error$ = this.errorBus.errors$ // <— init error stream
    this.initForm()
    this.watchFormChanges()

    // If parent didn't pass a student, try to load by :id from URL
    if (!this.student) {
      this.route.paramMap
        .pipe(
          map((pm) => Number(pm.get('id'))),
          filter((id) => !Number.isNaN(id)),
          switchMap((id) => this.studentService.getProfile(id))
          /* catchError((err) => {
            this.errorBus.publishGlobal(
              err?.error?.message ?? 'Profile load failed'
            )
            return of(null as Success<StudentProfile> | null)
          }) */
        )
        .subscribe((res) => {
          if (res?.data) {
            this.patchFromStudent(res.data)
            this.student = res.data // keep local reference for save
            this.cdr.markForCheck()
          }
        })
    } else {
      // parent provided student — patch immediately
      this.patchFromStudent(this.student)
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['student'] && this.profileForm) {
      const curr = changes['student'].currentValue as StudentProfile | undefined
      if (curr) this.patchFromStudent(curr)
    }
  }

  private initForm(): void {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      location: [''],
      resume: ['', [Validators.maxLength(500)]],
      // true FormArray for education
      education: this.fb.array<FormControl<string | null>>([]),
      // file control for upload component
      photo: [null as File | null],

      // optional socials you had
      facebook: [''],
      instagram: [''],
      twitter: [''],
      youtube: [''],
    })
  }

  private watchFormChanges(): void {
    this.profileForm.valueChanges.subscribe(() => {
      if (this.formSavedSuccessfully) {
        this.formSavedSuccessfully = false
        this.cdr.detectChanges()
      }
      // this.errorBus.clearFieldErrors(); // if you have such a helper
    })
  }

  // Map + Patch (null-safe)
  private patchFromStudent(s: StudentProfile): void {
    const next = {
      firstName: s.firstName ?? '',
      lastName: s.lastName ?? '',
      email: s.email ?? '',
      phone: s.phone ?? '',
      location: s.location ?? '',
      resume: s.resume ?? '',
      facebook: (s as any).facebook ?? '', // keep if you really store these
      instagram: (s as any).instagram ?? '',
      twitter: (s as any).twitter ?? '',
      youtube: (s as any).youtube ?? '',
      photo: null, // never patch file object from server
    }

    // patch primitives
    this.profileForm.patchValue(next, { emitEvent: false })

    // sync education FormArray
    const eduArr = this.education
    eduArr.clear({ emitEvent: false })
    ;(s.education ?? []).forEach((e) =>
      eduArr.push(new FormControl(e, { nonNullable: false }))
    )

    this.profileForm.markAsPristine()
    this.profileForm.updateValueAndValidity({ emitEvent: false })
  }

  // --- convenience getters ---
  get f() {
    return this.profileForm.controls as any
  }
  get education(): FormArray<FormControl<string | null>> {
    return this.profileForm.get('education') as FormArray<
      FormControl<string | null>
    >
  }

  // --- UI handlers ---
  addEducation() {
    this.education.push(new FormControl('', { nonNullable: false }))
    this.cdr.markForCheck()
  }
  removeEducation(index: number) {
    if (index >= 0) {
      this.education.removeAt(index)
      this.cdr.markForCheck()
    }
  }

  // receives File from <app-upload-photo>
  onPhotoChange(file: File | null) {
    this.profileForm.get('photo')?.setValue(file)
    this.profileForm.markAsDirty()
  }

  onSubmit() {
    this.submitted = true
    this.errorBus.clear()

    const studentId = this.student?.id
    if (this.profileForm.invalid || !studentId) {
      this.profileForm.markAllAsTouched()
      return
    }

    this.loading = true

    // Build multipart/form-data payload if backend expects it
    const form = this.profileForm.value

    this.studentService
      .saveProfile(studentId, form)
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
      .subscribe((res: Success<StudentProfile> | null) => {
        if (!res?.data) return

        this.toastr.success(res.message || 'Profil mis à jour')
        // re-patch with canonical backend values
        this.patchFromStudent(res.data)
        this.student = res.data
        this.formSavedSuccessfully = true
        this.cdr.markForCheck()
      })
  }
}
