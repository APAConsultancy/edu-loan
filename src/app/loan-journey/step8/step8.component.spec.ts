import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, of } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { TransitionService } from '../../services/transition.service';
import { LoanJourneyService } from '../loan-journey.service';

import { Step8Component } from './step8.component';

describe('Step8Component', () => {
  let component: Step8Component;
  let fixture: ComponentFixture<Step8Component>;
  let saveResult: Subject<any>;
  let saveCustomerDetails: jasmine.Spy;
  let setItem: jasmine.Spy;
  let startTransition: jasmine.Spy;
  let getCityName: jasmine.Spy;

  beforeEach(async () => {
    saveResult = new Subject<any>();
    saveCustomerDetails = jasmine.createSpy('saveCustomerDetails').and.returnValue(saveResult);
    setItem = jasmine.createSpy('setItem');
    startTransition = jasmine.createSpy('startTransition');
    getCityName = jasmine.createSpy('getCityName');
    await TestBed.configureTestingModule({
      imports: [Step8Component],
      providers: [
        provideRouter([]),
        { provide: LoanJourneyService, useValue: { saveCustomerDetails, getCityName } },
        { provide: TransitionService, useValue: { isTransitioning$: of(false), startTransition } },
        { provide: SessionService, useValue: {
          getItem: (key: string) => key === 'programDetails' || key === 'questionnaireDetails' ? '{}' : null,
          setItem
        } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Step8Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('saves disabled city values and waits for success before navigating', () => {
    component.contactForm.patchValue({
      name: 'Student', email: 'student@example.com', mobile: '1234567890',
      pinCode: '12345', cityName: 'Delhi', familyIncome: '10', gender: 'Female'
    });
    component.contactForm.get('cityName')?.disable();
    component.onSubmit();
    component.onSubmit();

    expect(saveCustomerDetails).toHaveBeenCalledTimes(1);
    expect(JSON.parse(setItem.calls.mostRecent().args[1]).cityName).toBe('Delhi');
    expect(startTransition).not.toHaveBeenCalled();
    saveResult.next({});
    expect(startTransition).toHaveBeenCalledTimes(1);
  });

  it('keeps the form available when submission fails', () => {
    component.contactForm.patchValue({
      name: 'Student', email: 'student@example.com', mobile: '1234567890',
      pinCode: '12345', cityName: 'Delhi', familyIncome: '10', gender: 'Female'
    });
    component.onSubmit();
    saveResult.error(new Error('unavailable'));

    expect(component.submitError).toContain('could not submit');
    expect(component.isSubmitting).toBeFalse();
    expect(startTransition).not.toHaveBeenCalled();
  });

  it('clears the previous city while a changed PIN is being looked up', () => {
    const firstLookup = new Subject<any>();
    const secondLookup = new Subject<any>();
    getCityName.and.returnValues(firstLookup, secondLookup);
    component.contactForm.get('pinCode')?.setValue('110001');
    firstLookup.next({ District: 'Delhi' });
    expect(component.contactForm.get('cityName')?.value).toBe('Delhi');
    expect(component.contactForm.get('cityName')?.disabled).toBeTrue();

    component.contactForm.get('pinCode')?.setValue('400001');
    expect(component.contactForm.get('cityName')?.value).toBe('');
    expect(component.contactForm.get('cityName')?.enabled).toBeTrue();
    firstLookup.next({ District: 'Old city' });
    expect(component.contactForm.get('cityName')?.value).toBe('');
    secondLookup.next({ District: 'Mumbai' });
    expect(component.contactForm.get('cityName')?.value).toBe('Mumbai');
  });
});
