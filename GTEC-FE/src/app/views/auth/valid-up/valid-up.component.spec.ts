import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidUpComponent } from './valid-up.component';

describe('ValidUpComponent', () => {
  let component: ValidUpComponent;
  let fixture: ComponentFixture<ValidUpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValidUpComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ValidUpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
