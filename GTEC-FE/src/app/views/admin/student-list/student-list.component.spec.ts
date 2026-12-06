import { ComponentFixture, TestBed } from '@angular/core/testing'

import { EnrollementListComponent } from './enrollement-list.component'

describe('EnrollementListComponent', () => {
  let component: EnrollementListComponent
  let fixture: ComponentFixture<EnrollementListComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnrollementListComponent],
    }).compileComponents()

    fixture = TestBed.createComponent(EnrollementListComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
