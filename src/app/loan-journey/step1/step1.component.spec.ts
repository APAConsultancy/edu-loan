import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { LoanJourneyService } from '../loan-journey.service';

import { Step1Component } from './step1.component';

describe('Step1Component', () => {
  let component: Step1Component;
  let fixture: ComponentFixture<Step1Component>;
  let session: jasmine.SpyObj<SessionService>;

  beforeEach(async () => {
    session = jasmine.createSpyObj('SessionService', ['getItem', 'setItem', 'removeAll', 'removeItem']);
    spyOn(window, 'scrollTo');
    await TestBed.configureTestingModule({
      imports: [Step1Component],
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: session },
        { provide: LoanJourneyService, useValue: { sendMessage: () => of({}) } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Step1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not erase saved answers when returning to the first step', () => {
    expect(session.removeAll).not.toHaveBeenCalled();
  });

  it('clears the previous journey when verifying a different mobile number', () => {
    session.getItem.and.returnValue('1234567890');
    component.stepOneForm.patchValue({ mobileno: '9876543210' });
    component.getOTP();

    expect(session.removeAll).toHaveBeenCalledTimes(1);
    expect(session.setItem).toHaveBeenCalledWith('mobile', '9876543210');
  });

  it('keeps saved answers when verifying the same mobile number', () => {
    session.getItem.and.returnValue('1234567890');
    component.stepOneForm.patchValue({ mobileno: '1234567890' });
    component.getOTP();

    expect(session.removeAll).not.toHaveBeenCalled();
  });
});
