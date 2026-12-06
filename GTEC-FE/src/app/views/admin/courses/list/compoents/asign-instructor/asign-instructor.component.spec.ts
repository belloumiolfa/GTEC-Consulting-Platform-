import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsignInstructorComponent } from './asign-instructor.component';

describe('AsignInstructorComponent', () => {
  let component: AsignInstructorComponent;
  let fixture: ComponentFixture<AsignInstructorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AsignInstructorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AsignInstructorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
