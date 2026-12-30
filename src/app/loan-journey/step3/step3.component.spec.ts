import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { TransitionService } from '../../services/transition.service';

import { Step3Component } from './step3.component';

describe('Step3Component', () => {
  let component: Step3Component;
  let fixture: ComponentFixture<Step3Component>;
  let startTransition: jasmine.Spy;
  let setItem: jasmine.Spy;

  beforeEach(async () => {
    startTransition = jasmine.createSpy('startTransition');
    setItem = jasmine.createSpy('setItem');
    await TestBed.configureTestingModule({
      imports: [Step3Component],
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: { getItem: () => null, setItem } },
        { provide: TransitionService, useValue: { isTransitioning$: of(false), startTransition } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Step3Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows invalid scores without starting a transition', () => {
    component.testScores[1].selected = 'Taken';
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.score-input');
    spyOn(input, 'scrollIntoView');
    component.nextStep();
    expect(component.testScores[1].touched).toBeTrue();
    expect(document.activeElement).toBe(input);
    expect(startTransition).not.toHaveBeenCalled();
  });

  it('starts the transition for valid scores', () => {
    component.nextStep();
    expect(setItem).toHaveBeenCalledWith('testScores', JSON.stringify(component.testScores));
    expect(startTransition).toHaveBeenCalledTimes(1);
  });

  it('accepts integer and two-decimal test scores', () => {
    expect(component.isValidScore('0')).toBeTrue();
    expect(component.isValidScore('7')).toBeTrue();
    expect(component.isValidScore('320')).toBeTrue();
    expect(component.isValidScore('7.5')).toBeTrue();
    expect(component.isValidScore('99.99')).toBeTrue();
  });

  it('rejects scores that cannot fit the decimal contract', () => {
    expect(component.isValidScore('')).toBeFalse();
    expect(component.isValidScore('-1')).toBeFalse();
    expect(component.isValidScore('7.555')).toBeFalse();
    expect(component.isValidScore('1000')).toBeFalse();
    expect(component.isValidScore('score')).toBeFalse();
  });
});
