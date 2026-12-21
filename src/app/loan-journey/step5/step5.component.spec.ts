import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { By } from '@angular/platform-browser';
import { AutocompleteComponent } from 'angular-ng-autocomplete';
import { of, throwError } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { TransitionService } from '../../services/transition.service';
import { LoanJourneyService } from '../loan-journey.service';

import { Step5Component } from './step5.component';

describe('Step5Component', () => {
  let component: Step5Component;
  let fixture: ComponentFixture<Step5Component>;
  let startTransition: jasmine.Spy;
  let session: jasmine.SpyObj<SessionService>;
  let getUniversities: jasmine.Spy;

  beforeEach(async () => {
    startTransition = jasmine.createSpy('startTransition');
    session = jasmine.createSpyObj('SessionService', ['getItem', 'setItem', 'removeItem']);
    session.getItem.and.returnValue(null);
    getUniversities = jasmine.createSpy('getUniversityDetailsByCountryName');
    await TestBed.configureTestingModule({
      imports: [Step5Component],
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: session },
        { provide: LoanJourneyService, useValue: { getUniversityDetailsByCountryName: getUniversities } },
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

  it('makes every returned university searchable and selectable', () => {
    const universities = Array.from({ length: 150 }, (_, i) => ({
      Id: i + 1, UniversityName: `University ${i + 1}`
    }));
    component.country = 'Canada';
    getUniversities.and.returnValue(of(universities));
    component.getUniversities();
    fixture.detectChanges();

    const autocomplete: AutocompleteComponent = fixture.debugElement.query(By.directive(AutocompleteComponent)).componentInstance;
    autocomplete.query = 'university 150';
    autocomplete.filterList();
    expect(autocomplete.filteredList).toEqual([universities[149]]);
    autocomplete.select(autocomplete.filteredList[0]);
    expect(session.setItem).toHaveBeenCalledWith('selectedUniversity', 'University 150');
    expect(component.Universities.length).toBe(151);
  });

  it('displays and selects a university through the search input', fakeAsync(() => {
    component.country = 'Others';
    getUniversities.and.returnValue(of([
      { Id: 1, UniversityName: 'University of Toronto' },
      { Id: 2, UniversityName: 'University of Melbourne' }
    ]));
    component.getUniversities();
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('ng-autocomplete input');
    input.dispatchEvent(new Event('focus'));
    input.value = 'Melbourne';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'e' }));
    tick(500);
    fixture.detectChanges();

    const result: HTMLElement = fixture.nativeElement.querySelector('.suggestions-container li > div');
    expect(result.textContent).toContain('University of Melbourne');
    result.click();
    expect(session.setItem).toHaveBeenCalledWith('selectedUniversity', 'University of Melbourne');
    expect(startTransition).toHaveBeenCalledTimes(1);
  }));

  it('reports an API failure and can retry loading universities', () => {
    component.country = 'Canada';
    getUniversities.and.returnValues(
      throwError(() => new HttpErrorResponse({ status: 500 })),
      of([{ Id: 1, UniversityName: 'Example University' }])
    );
    component.getUniversities();
    expect(component.universitiesLoadError).toBeTrue();
    component.getUniversities();
    expect(component.universitiesLoadError).toBeFalse();
    expect(component.Universities.map(item => item.UniversityName)).toEqual(['Example University', 'Other']);
  });
});
