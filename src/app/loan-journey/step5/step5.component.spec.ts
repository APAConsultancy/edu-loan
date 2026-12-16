import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { TransitionService } from '../../services/transition.service';
import { LoanJourneyService } from '../loan-journey.service';

import { Step5Component } from './step5.component';

describe('Step5Component', () => {
  let component: Step5Component;
  let fixture: ComponentFixture<Step5Component>;
  let startTransition: jasmine.Spy;
  let session: jasmine.SpyObj<SessionService>;

  beforeEach(async () => {
    startTransition = jasmine.createSpy('startTransition');
    session = jasmine.createSpyObj('SessionService', ['getItem', 'setItem', 'removeItem']);
    session.getItem.and.returnValue(null);
    await TestBed.configureTestingModule({
      imports: [Step5Component],
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: session },
        { provide: LoanJourneyService, useValue: {} },
        { provide: TransitionService, useValue: { isTransitioning$: of(false), startTransition } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Step5Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not transition for an unselected search', () => {
    component.onChangeSearch('Example');
    component.nextStep();
    expect(component.universityError).toBeTrue();
    expect(startTransition).not.toHaveBeenCalled();
  });

  it('saves a selected university before starting the transition', () => {
    component.selectEvent({ Id: 1, UniversityName: 'Example University' });
    expect(session.setItem).toHaveBeenCalledWith('selectedUniversity', 'Example University');
    expect(startTransition).toHaveBeenCalledTimes(1);
  });

  it('clears the confirmed university when the search is cleared', () => {
    component.confirmedUniversity = 'Example University';
    component.onChangeSearch('');
    component.nextStep();
    expect(session.removeItem).toHaveBeenCalledWith('selectedUniversity');
    expect(startTransition).not.toHaveBeenCalled();
  });
});
