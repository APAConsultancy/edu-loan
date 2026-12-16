import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { TransitionService } from '../../services/transition.service';
import { LoanJourneyService } from '../loan-journey.service';

import { Step2Component } from './step2.component';

describe('Step2Component', () => {
  let component: Step2Component;
  let fixture: ComponentFixture<Step2Component>;
  let session: jasmine.SpyObj<SessionService>;

  beforeEach(async () => {
    session = jasmine.createSpyObj('SessionService', ['getItem', 'setItem', 'removeItem']);
    session.getItem.and.returnValue('Canada');
    await TestBed.configureTestingModule({
      imports: [Step2Component],
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: session },
        { provide: LoanJourneyService, useValue: { getUniversityDetailsByCountryName: () => of([]) } },
        { provide: TransitionService, useValue: { isTransitioning$: of(false), startTransition: jasmine.createSpy('startTransition') } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Step2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('clears the previous university when the country changes', () => {
    component.selectCountry({ name: 'UK' });
    expect(session.removeItem).toHaveBeenCalledWith('selectedUniversity');
    expect(session.removeItem).toHaveBeenCalledWith('universities');
  });

  it('shows the original university field only for India', () => {
    component.selectedCountry = 'India';
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#universityName')).not.toBeNull();
    component.selectedCountry = 'Canada';
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#universityName')).toBeNull();
  });
});
