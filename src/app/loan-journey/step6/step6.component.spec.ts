import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { TransitionService } from '../../services/transition.service';

import { Step6Component } from './step6.component';

describe('Step6Component', () => {
  let component: Step6Component;
  let fixture: ComponentFixture<Step6Component>;
  let startTransition: jasmine.Spy;
  let setItem: jasmine.Spy;

  beforeEach(async () => {
    startTransition = jasmine.createSpy('startTransition');
    setItem = jasmine.createSpy('setItem');
    await TestBed.configureTestingModule({
      imports: [Step6Component],
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: { getItem: () => null, setItem } },
        { provide: TransitionService, useValue: { isTransitioning$: of(false), startTransition } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Step6Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows required-field errors immediately without a transition', () => {
    component.onSubmit();
    expect(component.submitted).toBeTrue();
    expect(component.programForm.touched).toBeTrue();
    expect(startTransition).not.toHaveBeenCalled();
  });

  it('uses the same validation for Next and Proceed', () => {
    component.nextStep();
    expect(startTransition).not.toHaveBeenCalled();
    component.programForm.setValue({ degree: 'PG', programName: 'STEM', courseDuration: '24' });
    component.nextStep();
    expect(setItem).toHaveBeenCalledWith('programDetails', JSON.stringify(component.programForm.value));
    expect(startTransition).toHaveBeenCalledTimes(1);
  });
});
