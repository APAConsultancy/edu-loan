import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { TransitionService } from '../../services/transition.service';

import { Step4Component } from './step4.component';

describe('Step4Component', () => {
  let component: Step4Component;
  let fixture: ComponentFixture<Step4Component>;
  let setItem: jasmine.Spy;
  let startTransition: jasmine.Spy;

  beforeEach(async () => {
    setItem = jasmine.createSpy('setItem');
    startTransition = jasmine.createSpy('startTransition');
    await TestBed.configureTestingModule({
      imports: [Step4Component],
      providers: [
        provideRouter([]),
        { provide: TransitionService, useValue: { isTransitioning$: of(false), startTransition } }
      ]
    })
    .overrideComponent(Step4Component, { set: { providers: [
      { provide: SessionService, useValue: { getItem: () => null, setItem } }
    ] } })
    .compileComponents();

    fixture = TestBed.createComponent(Step4Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('saves the selected status before the transition', () => {
    component.selectStatus('Confirmed');
    expect(setItem).toHaveBeenCalledWith('selectedAdmissionStatus', 'Confirmed');
    expect(startTransition).toHaveBeenCalledTimes(1);
  });
});
