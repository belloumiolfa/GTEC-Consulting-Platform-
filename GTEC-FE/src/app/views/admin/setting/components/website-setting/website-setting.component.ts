import { CommonModule } from '@angular/common'
import { Component, OnInit } from '@angular/core'
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms'
import { SettingsServiceService } from '@/app/core/service/settings-service.service'
import { ToastrService } from 'ngx-toastr'
import { GeneralSettings, Success } from '@/app/core/models/config.model'

@Component({
  selector: 'website-setting',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './website-setting.component.html',
  styles: ``,
})
export class WebsiteSettingComponent implements OnInit {
  form!: FormGroup
  loading = false

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsServiceService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.buildForm()
    this.loadSettings()
  }

  // ========================
  //   FORM INITIALISATION
  // ========================

  private buildForm(): void {
    this.form = this.fb.group({
      // siteName: ['', Validators.required],

      copyright: ['', Validators.required],
      siteEmail: ['', [Validators.required, Validators.email]],
      supportEmail: ['', [Validators.email]],
      description: [''],
      phone: [''],
      allowRegistration: ['', Validators.required],
      addresses: this.fb.array([this.buildAddressGroup()]),
    })
  }

  // --- Adresse de contact ---

  get addressesFA(): FormArray {
    return this.form.get('addresses') as FormArray
  }

  private buildAddressGroup(address: string = ''): FormGroup {
    return this.fb.group({
      address: [address, Validators.required],
    })
  }

  addAddress(): void {
    this.addressesFA.push(this.buildAddressGroup())
  }

  removeAddress(index: number): void {
    this.addressesFA.removeAt(index)
  }

  // ========================
  //   LOAD SETTINGS (GET)
  // ========================

  private loadSettings(): void {
    this.loading = true

    this.settingsService.getSettings().subscribe({
      next: (res: Success<GeneralSettings>) => {
        const data = res.data

        // Patch les champs simples
        this.form.patchValue({
          copyright: data.copyright,
          siteEmail: data.siteEmail,
          supportEmail: data.supportEmail,
          description: data.description,
          phone: data.phone,
          allowRegistration: data.allowRegistration,
        })

        // Gérer le FormArray "addresses" à partir d'un string[]
        this.addressesFA.clear()
        if (data.addresses && data.addresses.length > 0) {
          data.addresses.forEach((addr) =>
            this.addressesFA.push(this.buildAddressGroup(addr))
          )
        } else {
          // au moins une ligne vide
          this.addAddress()
        }

        this.loading = false
      },
      error: (err) => {
        console.error('Error loading settings', err)
        this.toastr.error('Erreur lors du chargement des paramètres')
        this.loading = false
      },
    })
  }

  // ========================
  //   SUBMIT (UPDATE)
  // ========================

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }

    // Transformer le FormArray [{address:'...'}] -> string[]
    const addresses: string[] = this.addressesFA.controls
      .map((ctrl) => ctrl.get('address')?.value)
      .filter((v) => !!v) // enlever les vides

    const payload: GeneralSettings = {
      ...this.form.value,
      addresses: addresses,
    }

    this.loading = true

    this.settingsService.updateSettings(payload).subscribe({
      next: (res: Success<GeneralSettings>) => {
        this.toastr.success(res.message || 'Paramètres mis à jour')
        this.loading = false
      },
      error: (err) => {
        console.error('Error updating settings', err)
        this.toastr.error('Erreur lors de la mise à jour des paramètres')
        this.loading = false
      },
    })
  }

  // ========================
  //   RESET TO DEFAULTS
  // ========================

  onResetToDefaults(): void {
    this.loading = true

    this.settingsService.resetSettings().subscribe({
      next: (res: Success<GeneralSettings>) => {
        const data = res.data

        this.form.patchValue({
          copyright: data.copyright,
          siteEmail: data.siteEmail,
          supportEmail: data.supportEmail,
          description: data.description,
          phone: data.phone,
          allowRegistration: data.allowRegistration,
        })

        this.addressesFA.clear()
        if (data.addresses && data.addresses.length > 0) {
          data.addresses.forEach((addr) =>
            this.addressesFA.push(this.buildAddressGroup(addr))
          )
        } else {
          this.addAddress()
        }

        this.toastr.info(res.message || 'Paramètres réinitialisés')
        this.loading = false
      },
      error: (err) => {
        console.error('Error resetting settings', err)
        this.toastr.error('Erreur lors de la réinitialisation des paramètres')
        this.loading = false
      },
    })
  }
}
