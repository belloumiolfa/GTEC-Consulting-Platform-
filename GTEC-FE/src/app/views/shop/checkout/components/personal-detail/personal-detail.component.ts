import { StudentProfile, Success } from '@/app/core/models/student.model'
import { StudentService } from '@/app/core/service/studednt-service.service'
import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  signal,
} from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { of, catchError, Observable, finalize } from 'rxjs'
import { CommonModule } from '@angular/common'
import { ApiErrorBusService } from '@/app/core/helpers/error.interceptor'
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms'
import { ToastrService } from 'ngx-toastr'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { Store } from '@ngrx/store'
import { User } from '@/app/core/models/user.model'
import { getUser } from '@/app/store/authentication/authentication.selector'

@Component({
  selector: 'checkout-personal-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './personal-detail.component.html',
  styles: ``,
})
export class PersonalDetailComponent {
  @Input() byAdmin!: boolean

  private studentSvc = inject(StudentService)
  private fb = inject(FormBuilder)
  private toastr = inject(ToastrService)
  private errorBus = inject(ApiErrorBusService)
  private cdr = inject(ChangeDetectorRef)

  error$!: Observable<Record<string, string> | null>

  profileForm!: FormGroup
  loading = false
  submitted = false
  formSavedSuccessfully = false
  error = signal<string | null>(null)
  currentUser!: User | null

  // will be set from route param
  private studentId!: number

  // Expose the loaded profile for template if needed
  profile$ = of(null as StudentProfile | null | undefined)

  constructor(private store: Store) {
    // nothing special here, all init in ngOnInit

    this.error$ = this.errorBus.errors$
    this.initForm()
    this.watchFormChanges()

    this.store.select(getUser).subscribe((user) => {
      this.currentUser = user
      this.studentId = user?.id ?? 0
    })

    this.studentSvc
      .getProfile(this.studentId)
      .subscribe((res: Success<StudentProfile>) => {
        // this.patchFromStudent(res.data)
        console.log('*******************************', res.data)
      })
  }

  // ---------- FORM SETUP ----------

  private initForm(): void {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      location: [''],
    })
  }

  private watchFormChanges(): void {
    this.profileForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.formSavedSuccessfully) {
        this.formSavedSuccessfully = false
        this.cdr.detectChanges()
      }
      // Optionnel : clear field-level errors if you have such a method
      // this.errorBus.clearFieldErrors();
    })
  }

  // Patch form with loaded student profile
  private patchFromStudent(s: StudentProfile | undefined): void {
    const next = {
      firstName: s?.firstName ?? '',
      lastName: s?.lastName ?? '',
      email: s?.email ?? '',
      phone: s?.phone ?? '',
      location: s?.location ?? '',
    }

    this.profileForm.patchValue(next, { emitEvent: false })
    this.profileForm.markAsPristine()
    this.profileForm.updateValueAndValidity({ emitEvent: false })
  }

  get f() {
    return this.profileForm.controls as any
  }

  // ---------- LIFECYCLE ----------

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    /*  
    
    this.route.paramMap.subscribe((params) => {
      const idParam = Number(params.get('id'))
      this.studentId = idParam
      console.log(idParam)

       this.studentSvc
        .getProfile(idParam)
        .subscribe((res: Success<StudentProfile>) => {
          //  this.patchFromStudent(res.data)
          console.log('*******************************', res.data)
        }) 
    })
        */
    // Build the source of userId based on route param (admin editing a student)
    /*  const userId$ = this.route.paramMap.pipe(
      map((pm) => Number(pm.get('id'))),
      filter((id) => !Number.isNaN(id)),
      tap((id) => (this.studentId = id))
    )

    console.log('rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr')

    this.profile$ = userId$.pipe(
      switchMap((id) => this.studentSvc.getProfile(id)),
      map((res: Success<StudentProfile>) => {
        console.log('*******************************', res)

        this.patchFromStudent(res.data)
        return res.data
      }),
      catchError((err) => {
        this.error.set(err?.error?.message ?? 'Failed to load profile')
        return of(null)
      })
    ) */
  }
  // ---------- SAVE ----------

  onSave(): void {
    this.submitted = true

    if (!this.profileForm || this.profileForm.invalid) {
      this.profileForm.markAllAsTouched()
      return
    }
    console.log(this.studentId)

    if (!this.studentId) {
      this.toastr.error("Impossible d'identifier l'étudiant.")
      return
    }

    this.loading = true
    this.formSavedSuccessfully = false
    this.error.set(null)

    const payload = this.profileForm.value

    // ⚠️ Adapte cette méthode au nom réel de ton service
    this.studentSvc
      .saveProfile(this.studentId, payload)
      .pipe(
        finalize(() => {
          this.loading = false
          this.cdr.markForCheck()
        }),
        catchError((err) => {
          const msg =
            err?.error?.message ??
            "Une erreur s'est produite lors de l'enregistrement du profil."
          this.error.set(msg)
          this.toastr.error(msg)
          return of(null)
        })
      )
      .subscribe((res: Success<StudentProfile> | null) => {
        if (!res) return
        this.formSavedSuccessfully = true

        this.patchFromStudent(res.data)
        this.toastr.success('Profil mis à jour avec succès.')
      })
  }
}
