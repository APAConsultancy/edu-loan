import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { LoanJourneyService } from '../loan-journey.service';

import { Step9Component } from './step9.component';

describe('Step9Component', () => {
  let component: Step9Component;
  let fixture: ComponentFixture<Step9Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Step9Component],
      providers: [
        provideRouter([]),
        { provide: LoanJourneyService, useValue: { getBankNames: () => of([]) } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Step9Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('8');
  });
});
