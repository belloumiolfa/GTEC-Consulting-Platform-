import {
  AfterViewInit,
  Directive,
  ElementRef,
  Input,
  OnDestroy,
} from '@angular/core'
import Choices, { Options as ChoiceOption } from 'choices.js'

export type SelectOptions = Partial<ChoiceOption>

@Directive({
  selector: '[selectFormInput]',
  standalone: true,
})
export class SelectFormInputDirective implements AfterViewInit, OnDestroy {
  @Input() onChange?: (values: string[]) => void
  @Input() options?: SelectOptions
  @Input() initialValues: string[] = []

  private choices!: Choices

  constructor(private eleRef: ElementRef<HTMLInputElement>) {}

  ngAfterViewInit(): void {
    this.initChoices()
  }

  private initChoices() {
    // ✅ Initialize Choices
    this.choices = new Choices(this.eleRef.nativeElement, {
      removeItemButton: true,
      shouldSort: false,
      placeholder: true,
      placeholderValue: 'Type and hit enter',
      ...this.options,
    })

    // ✅ Set initial values if provided
    if (this.initialValues.length) {
      this.initialValues.forEach((val) => {
        this.choices.setValue([{ value: val, label: val }])
      })
    }

    // ✅ Listen for changes
    this.eleRef.nativeElement.addEventListener('change', () => {
      const values = this.choices.getValue(true) as string[]
      this.onChange?.(values)
    })
  }

  ngOnDestroy(): void {
    this.choices?.destroy()
  }
}
