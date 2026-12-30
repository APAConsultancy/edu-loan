import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { SessionService } from '../common/services/session.service';
import { Lead, PortalService } from './portal.service';
import { PortalComponent } from './portal.component';

describe('PortalComponent', () => {
  let fixture: ComponentFixture<PortalComponent>;
  let component: PortalComponent;
  let portal: jasmine.SpyObj<PortalService>;
  let session: jasmine.SpyObj<SessionService>;
  const lead: Lead = {
    Id: 1, Name: 'Customer', PhoneNumber: '9876543210', Email: null,
    City: null, UniversityName: null, Country: null, LoanAmount: null, CreatedDate: null,
    Status: 'New enquiry', AssignedStaffId: null, AssignedStaffName: null
  };

  beforeEach(async () => {
    portal = jasmine.createSpyObj('PortalService', ['token', 'setToken', 'signOut', 'login', 'get', 'change']);
    session = jasmine.createSpyObj('SessionService', ['getItem', 'setItem', 'removeItem', 'clearJourneyAnswers']);
    await TestBed.configureTestingModule({
      imports: [PortalComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { kind: 'lead' } } } },
        { provide: PortalService, useValue: portal },
        { provide: SessionService, useValue: session }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(PortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('asks for mobile verification rather than requesting lead data without a session', () => {
    expect(portal.get).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Check your application status');
    expect(fixture.nativeElement.textContent).not.toContain('Verify your email');
  });

  it('does not classify approved or rejected enquiries as open', () => {
    component.leads = [{ ...lead, Status: 'Loan Approved' }, { ...lead, Id: 2, Status: 'Application Rejected' }];
    expect(component.hasOpen).toBeFalse();
  });

  it('clears answers and retains the verified session when starting fresh', () => {
    portal.token.and.returnValue('verified-token');
    session.getItem.and.returnValue('9876543210');
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    component.startFresh();
    expect(session.clearJourneyAnswers).toHaveBeenCalled();
    expect(session.setItem).toHaveBeenCalledWith('portal-start-fresh', 'true');
    expect(navigate).toHaveBeenCalledWith(['/step1']);
  });

  it('shows an invalid-password error rather than a session-expiry message', () => {
    component.kind = 'staff';
    portal.login.and.returnValue(throwError(() => new HttpErrorResponse({
      status: 401, error: { message: 'Invalid username or password.' }
    })));
    component.login();
    expect(component.error).toBe('Invalid username or password.');
  });

  it('requests all matching enquiries for CSV export', () => {
    component.kind = 'staff';
    component.search = 'customer';
    component.statusFilter = 'Loan Approved';
    portal.get.and.returnValue(of({ data: [] }));

    component.exportLeadsCsv();

    expect(portal.get).toHaveBeenCalledWith(
      'staff',
      '/export?search=customer&status=Loan+Approved&assignment=&metric='
    );
  });

  it('loads status options immediately after staff login', () => {
    component.kind = 'staff';
    component.username = 'admin';
    component.password = 'password';
    portal.login.and.returnValue(of({
      token: 'staff-token',
      user: { id: 1, role: 'admin', name: 'Admin' }
    }));
    portal.get.and.returnValue(of({ data: [], hasMore: false }));

    component.login();

    expect(portal.get).toHaveBeenCalledWith('staff', '/statuses');
  });

  it('sends the completed metric to the API for server-side filtering', () => {
    component.kind = 'staff';
    portal.get.and.returnValue(of({ data: [], hasMore: false }));
    component.filterStaffMetric('completed');

    expect(portal.get).toHaveBeenCalledWith(
      'staff',
      '?page=1&search=&status=&assignment=&metric=completed'
    );
  });
});
