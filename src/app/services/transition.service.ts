import { Injectable } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TransitionService {
  private transitioning = new BehaviorSubject<boolean>(false);
  private timer: ReturnType<typeof setTimeout> | undefined;
  isTransitioning$ = this.transitioning.asObservable();

  constructor(router: Router) {
    router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.cancelTransition();
      }
    });
  }

  startTransition(action: () => void, duration = 3500) {
    if (this.timer !== undefined) {
      return;
    }
    this.transitioning.next(true);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.transitioning.next(false);
      action();
    }, duration);
  }

  cancelTransition() {
    if (this.timer !== undefined) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
    this.transitioning.next(false);
  }
}
