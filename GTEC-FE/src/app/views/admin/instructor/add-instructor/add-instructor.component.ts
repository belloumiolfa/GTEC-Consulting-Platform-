import { ChangeDetectorRef, Component, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms'
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap'
import { Router, ActivatedRoute } from '@angular/router'
import { Observable, Subscription } from 'rxjs'
import { ToastrService } from 'ngx-toastr'

import { GeneralInformationComponent } from './components/general-information/general-information.component'
import { EducationComponent } from './components/education/education.component'
import { ExperienceComponent } from './components/experience/experience.component'

import { InstructorServiceService } from '@/app/core/service/instructor-service.service'
import { InstructorData } from '@/app/core/models/instructor.model'
import { Success } from '@/app/core/models/auth.model'
import { environment } from '@/environments/environment'
import { UploadPhotoComponent } from "./components/upload-photo/upload-photo.component";

@Component({
  selector: 'app-add-instructor',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbNavModule,
    GeneralInformationComponent,
    EducationComponent,
    ExperienceComponent,
    UploadPhotoComponent
],
  templateUrl: './add-instructor.component.html',
  styleUrl: './add-instructor.component.scss',
})
export class AddInstructorComponent {
  private fb = inject(FormBuilder)
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private cdr = inject(ChangeDetectorRef)
  private toastr = inject(ToastrService)
  private instructorService = inject(InstructorServiceService)

  basicUrl = environment.uploadsBaseUrl

  instructorForm!: FormGroup
  error$!: Observable<{ [key: string]: string } | null>
  loading$!: Observable<boolean>

  instructorId!: number | null
  instructor$!: InstructorData | undefined
  photoPreview!: string

  submitted = false
  formSavedSuccessfully = false
  private routeSub!: Subscription

  // getters
  get educationFA(): FormArray<FormGroup> {
    return this.instructorForm.get('education') as FormArray<FormGroup>
  }
  get experienceFA(): FormArray<FormGroup> {
    return this.instructorForm.get('experience') as FormArray<FormGroup>
  }
  get form() {
    return this.instructorForm.controls
  }

  ngOnInit(): void {
    this.initForm()
    this.loadInstructorFromRoute()
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe()
  }

  private initForm(): void {
    this.instructorForm = this.fb.group({
      firstName: this.fb.control<string>('', {
        validators: [Validators.required],
      }),
      lastName: this.fb.control<string>('', {
        validators: [Validators.required],
      }),
      profession: this.fb.control<string>(''),
      email: this.fb.control<string>('', { validators: [Validators.email] }),
      phone: this.fb.control<string>(''),
      gender: this.fb.control<string>(''),
      address: this.fb.control<string>(''),
      resume: this.fb.control<string>(''),
      photo: this.fb.control<File | string | null>(null),
      education: this.fb.array<FormGroup>([]),
      experience: this.fb.array<FormGroup>([]),
      skills: this.fb.control<string>(''), // comma-separated
      course: this.fb.control<number | null>(null),
    })

    this.instructorForm.valueChanges.subscribe(() => {
      if (this.formSavedSuccessfully) {
        this.formSavedSuccessfully = false
        this.cdr.detectChanges()
      }
    })
  }

  private loadInstructorFromRoute(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id')
      this.instructorId = idParam && idParam !== 'null' ? +idParam : null

      if (this.instructorId) {
        this.instructorService
          .getAcceptedInstructorById(this.instructorId)
          .subscribe({
            next: (res) => {
              this.instructor$ = res.data
              this.setPhotoPreview(res.data.photo)
              console.log(res.data)

              this.instructorForm.patchValue(
                {
                  firstName: res.data.firstName ?? '',
                  lastName: res.data.lastName ?? '',
                  profession: res.data.profession ?? '',
                  email: res.data.email ?? '',
                  phone: res.data.phone ?? '',
                  gender: res.data.gender ?? '',
                  address: res.data.address ?? '',
                  resume: res.data.resume ?? '',
                  photo: res.data.photo ?? null,
                  skills: (res.data.skills ?? []).join(', '),
                },
                { emitEvent: false }
              )

              // education: array of {title,institute}
              const eduArr = this.educationFA
              eduArr.clear({ emitEvent: false })
              ;(res.data.education ?? []).forEach((e: any) => {
                eduArr.push(
                  this.fb.group({
                    title: this.fb.control<string>(e?.title ?? ''),
                    institute: this.fb.control<string>(e?.institute ?? ''),
                  })
                )
              })

              // experience: array of {title,company,years}
              const expArr = this.experienceFA
              expArr.clear({ emitEvent: false })
              ;(res.data.experiences ?? []).forEach((e: any) => {
                expArr.push(
                  this.fb.group({
                    title: this.fb.control<string>(e?.title ?? ''),
                    company: this.fb.control<string>(e?.company ?? ''),
                    years: this.fb.control<string>(e?.years ?? ''),
                  })
                )
              })

              this.instructorForm.markAsPristine()
              this.instructorForm.updateValueAndValidity({ emitEvent: false })
            },
            error: (err) => console.error('Failed to fetch instructor', err),
          })
      } else {
        // new
        this.setPhotoPreview(undefined)
      }
    })
  }

  onPhotoChange(file: File | null): void {
    this.instructorForm.get('photo')?.setValue(file)
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => (this.photoPreview = e.target?.result as string)
      reader.readAsDataURL(file)
    } else {
      this.setPhotoPreview(this.instructor$?.photo)
    }
  }

  setPhotoPreview(photo?: string) {
    this.photoPreview = photo
      ? this.basicUrl + photo
      : 'assets/images/avatar/13.png'
  }
  // assemble payload and call service
  onSave(): void {
    this.submitted = true
    this.instructorForm.markAllAsTouched()
    if (this.instructorForm.invalid) return

    const raw = this.instructorForm.getRawValue()

    const payload = {
      firstName: raw.firstName?.trim(),
      lastName: raw.lastName?.trim(),
      profession: raw.profession ?? '',
      email: raw.email ?? '',
      phone: raw.phone ?? '',
      gender: raw.gender ?? '',
      address: raw.address ?? '',
      resume: raw.resume ?? '',
      skills: (raw.skills ?? '')
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => s.length),
      course: raw.course ?? null,
      education: (raw.education ?? []).map((e: any) => ({
        title: (e?.title ?? '').trim(),
        institute: (e?.institute ?? '').trim(),
      })),
      experience: (raw.experience ?? []).map((e: any) => ({
        title: (e?.title ?? '').trim(),
        company: (e?.company ?? '').trim(),
        years: (e?.years ?? '').trim(),
      })),
    }

    const formData = new FormData()
    formData.append(
      'dto',
      new Blob([JSON.stringify(payload)], { type: 'application/json' })
    )
    const photoVal = this.instructorForm.get('photo')?.value
    if (photoVal instanceof File) {
      formData.append('photo', photoVal)
    }

    this.instructorService
      .saveInstructor(this.instructorId, formData)
      .subscribe({
        next: (res) => {
          this.toastr.success(res.message ?? 'Saved')
          this.formSavedSuccessfully = true
          const newId = res.entityId ?? this.instructorId
          if (newId != null) {
            this.router.navigate(
              ['/admin/instructor/create-instructor/', newId],
              { replaceUrl: true }
            )
          }
        },
        error: (err) => {
          console.error('Failed to save instructor', err)
        },
      })
  }
}
