import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { LoanJourneyService } from '../loan-journey.service';
import { Step9Component } from './step9.component';

describe('Step9Component', () => {
  let fixture: ComponentFixture<Step9Component>;
  let getBankNames: jasmine.Spy;
  let addAlreadyAppliedDetails: jasmine.Spy;
  let session: jasmine.SpyObj<SessionService>;

  beforeEach(async () => {
    getBankNames = jasmine.createSpy('getBankNames').and.returnValue(of([
      { Id: 1, BankName: 'ICICI Bank', BankLogoUrl: 'https://example.com/logo.png' },
      { Id: 2, BankName: 'None of the above', BankLogoUrl: null },
      { Id: 3, BankName: 'Axis Bank', BankLogoUrl: 'https://example.com/axis.png' }
    ]));
    addAlreadyAppliedDetails = jasmine.createSpy('addAlreadyAppliedDetails')
      .and.returnValue(of({ success: true, data: {} }));
    session = jasmine.createSpyObj('SessionService', ['getItem', 'removeItem']);
    await TestBed.configureTestingModule({
      imports: [Step9Component],
      providers: [
        provideRouter([]),
        { provide: LoanJourneyService, useValue: { getBankNames, addAlreadyAppliedDetails } },
        { provide: SessionService, useValue: session }
      ]
    }).compileComponents();
  });

  it('shows confirmation only after submission and uses a fallback for missing or broken logos', () => {
    session.getItem.and.returnValue('true');
    fixture = TestBed.createComponent(Step9Component);
    fixture.detectChanges();

    const page: HTMLElement = fixture.nativeElement;
    expect(page.textContent).toContain('Application submitted');
    expect(page.querySelector('#already-applied')).toBeNull();
    expect(addAlreadyAppliedDetails).not.toHaveBeenCalled();
    expect(page.querySelectorAll('.bank-card').length).toBe(3);
    expect(page.querySelectorAll('.bank-logo svg').length).toBe(1);
    page.querySelector('img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(page.querySelectorAll('.bank-logo svg').length).toBe(2);
    page.querySelector<HTMLAnchorElement>('.completion-button')?.click();
    expect(session.removeItem).toHaveBeenCalledWith('applicationSubmitted');
  });

  it('does not claim submission when the page is opened directly and reports bank errors', () => {
    getBankNames.and.returnValue(throwError(() => new Error('unavailable')));
    spyOn(console, 'error');
    fixture = TestBed.createComponent(Step9Component);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Application submitted');
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Unable to load');
  });
});
