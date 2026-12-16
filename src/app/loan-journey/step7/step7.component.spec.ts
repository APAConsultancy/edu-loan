import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { TransitionService } from '../../services/transition.service';

import { Step7Component } from './step7.component';

describe('Step7Component', () => {
  let component: Step7Component;
  let fixture: ComponentFixture<Step7Component>;
  let startTransition: jasmine.Spy;
  let setItem: jasmine.Spy;

  beforeEach(async () => {
    startTransition = jasmine.createSpy('startTransition');
    setItem = jasmine.createSpy('setItem');
    await TestBed.configureTestingModule({
      imports: [Step7Component],
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: { getItem: () => null, setItem } },
        { provide: TransitionService, useValue: { isTransitioning$: of(false), startTransition } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Step7Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.questionnaireForm.get('startYear')?.value).toBe('');
    expect(component.questionnaireForm.get('startMonth')?.value).toBe('');
  });

  it('validates Next immediately without starting a transition', () => {
    component.nextStep();
    expect(component.submitted).toBeTrue();
    expect(component.questionnaireForm.touched).toBeTrue();
    expect(startTransition).not.toHaveBeenCalled();
  });

  it('saves edited answers before advancing with Next', () => {
    const answers = { intake: 'Fall Intake', loanAmount: '20-50 Lakhs', loanType: 'Secured', startMonth: 'January-March', startYear: '2027' };
    component.questionnaireForm.setValue(answers);
    component.nextStep();
    expect(setItem).toHaveBeenCalledWith('questionnaireDetails', JSON.stringify(answers));
    expect(startTransition).toHaveBeenCalledTimes(1);
  });
});
