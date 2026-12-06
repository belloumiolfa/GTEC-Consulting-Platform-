import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoToProfileMoalComponent } from './go-to-profile-moal.component';

describe('GoToProfileMoalComponent', () => {
  let component: GoToProfileMoalComponent;
  let fixture: ComponentFixture<GoToProfileMoalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoToProfileMoalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoToProfileMoalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
