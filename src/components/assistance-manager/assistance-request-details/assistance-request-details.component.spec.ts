import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssistanceRequestDetailsComponent } from './assistance-request-details.component';

describe('AssistanceRequestDetailsComponent', () => {
  let component: AssistanceRequestDetailsComponent;
  let fixture: ComponentFixture<AssistanceRequestDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssistanceRequestDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssistanceRequestDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
