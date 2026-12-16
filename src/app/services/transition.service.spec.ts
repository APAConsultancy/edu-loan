import { fakeAsync, tick } from '@angular/core/testing';
import { NavigationStart, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { TransitionService } from './transition.service';

describe('TransitionService', () => {
  let events: Subject<NavigationStart>;
  let service: TransitionService;

  beforeEach(() => {
    events = new Subject<NavigationStart>();
    service = new TransitionService({ events: events.asObservable() } as Router);
  });

  it('runs one action after the transition and ignores repeated clicks', fakeAsync(() => {
    const action = jasmine.createSpy('action');
    const secondAction = jasmine.createSpy('secondAction');
    const states: boolean[] = [];
    service.isTransitioning$.subscribe(state => states.push(state));

    service.startTransition(action);
    service.startTransition(secondAction);
    tick(3500);

    expect(action).toHaveBeenCalledTimes(1);
    expect(secondAction).not.toHaveBeenCalled();
    expect(states).toEqual([false, true, false]);
  }));

  it('cancels a pending action when navigation starts', fakeAsync(() => {
    const action = jasmine.createSpy('action');
    service.startTransition(action, 10000);
    events.next(new NavigationStart(1, '/step1'));
    tick(10000);

    expect(action).not.toHaveBeenCalled();
    const nextAction = jasmine.createSpy('nextAction');
    service.startTransition(nextAction);
    tick(3500);
    expect(nextAction).toHaveBeenCalledTimes(1);
  }));
});