import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { SessionService } from '../../common/services/session.service';
import { Lead, PortalService } from '../../portal/portal.service';
import { LoanJourneyService } from '../loan-journey.service';
import { LeadChoiceDialogComponent } from './lead-choice-dialog.component';
import { Step1Component } from './step1.component';

describe('Step1Component', () => {
  let component: Step1Component;
  let fixture: ComponentFixture<Step1Component>;
  let session: jasmine.SpyObj<SessionService>;
  let portal: jasmine.SpyObj<PortalService>;
  let dialog: jasmine.SpyObj<MatDialog>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<LeadChoiceDialogComponent, 'new' | 'track'>>;
  const phone = '9876543210';
  const lead: Lead = {
    Id: 1, Name: 'Customer', PhoneNumber: phone, Email: null, City: null,
    UniversityName: 'University', Country: 'India', LoanAmount: null, CreatedDate: null,
    Status: 'New enquiry', AssignedStaffId: null, AssignedStaffName: null
  };

  beforeEach(async () => {
    session = jasmine.createSpyObj('SessionService', ['getItem', 'setItem', 'removeAll', 'removeItem', 'clearJourneyAnswers']);
    portal = jasmine.createSpyObj('PortalService', ['token', 'setToken', 'signOut', 'requestSmsCode', 'verifySmsCode', 'get']);
    portal.requestSmsCode.and.returnValue(of({ message: 'OTP requested.' }));
    dialog = jasmine.createSpyObj('MatDialog', ['open']);
    dialogRef = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
    dialogRef.afterClosed.and.returnValue(of('new'));
    dialog.open.and.returnValue(dialogRef);
    spyOn(window, 'scrollTo');
    await TestBed.configureTestingModule({
      imports: [Step1Component],
      providers: [
        provideRouter([]),
        { provide: MatDialog, useValue: dialog },
        { provide: PortalService, useValue: portal },
        { provide: SessionService, useValue: session },
        { provide: LoanJourneyService, useValue: { savePreDetails: () => of({}) } }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Step1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('clears saved answers when requesting an OTP for a different number', () => {
    session.getItem.and.callFake((key: string) => key === 'mobile' ? '1234567890' : null);
    component.stepOneForm.patchValue({ mobileno: phone });
    component.getOTP();
    expect(session.removeAll).toHaveBeenCalledTimes(1);
    expect(session.setItem).toHaveBeenCalledWith('mobile', phone);
    expect(portal.requestSmsCode).toHaveBeenCalledWith(phone);
  });

  it('shows the existing enquiry choice after server verification', () => {
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate');
    dialogRef.afterClosed.and.returnValue(of('track'));
    portal.verifySmsCode.and.returnValue(of({ token: 'verified-token' }));
    portal.get.and.returnValue(of({ data: [lead], hasMore: false, verifiedPhone: phone }));
    component.mobile = phone;
    component.onOtpChange('12345');
    expect(portal.setToken).toHaveBeenCalledWith('lead', 'verified-token');
    expect(portal.get).toHaveBeenCalledWith('lead', '?page=1');
    expect(dialog.open).toHaveBeenCalled();
    expect(dialog.open).toHaveBeenCalledWith(
      LeadChoiceDialogComponent,
      jasmine.objectContaining({
        maxHeight: 'calc(100dvh - 32px)',
        maxWidth: jasmine.stringContaining('100vw')
      })
    );
    expect(navigate).toHaveBeenCalledWith(['/track']);
  });

  it('starts fresh when selected without asking for the OTP again', () => {
    portal.verifySmsCode.and.returnValue(of({ token: 'verified-token' }));
    portal.get.and.returnValue(of({ data: [lead], hasMore: false, verifiedPhone: phone }));
    component.mobile = phone;
    component.onOtpChange('12345');
    expect(session.clearJourneyAnswers).toHaveBeenCalled();
    expect(component.showMobileComponent).toBeTrue();
    expect(portal.requestSmsCode).not.toHaveBeenCalled();
  });

  it('does not show the choice when only closed enquiries exist', () => {
    portal.verifySmsCode.and.returnValue(of({ token: 'verified-token' }));
    portal.get.and.returnValue(of({ data: [{ ...lead, Status: 'Loan Approved' }], hasMore: false, verifiedPhone: phone }));
    component.mobile = phone;
    component.onOtpChange('12345');
    expect(dialog.open).not.toHaveBeenCalled();
    expect(component.showMobileComponent).toBeTrue();
  });

  it('does not look up enquiries when OTP verification fails', () => {
    portal.verifySmsCode.and.returnValue(throwError(() => new HttpErrorResponse({ status: 401 })));
    component.mobile = phone;
    component.onOtpChange('12345');
    expect(portal.get).not.toHaveBeenCalled();
    expect(component.phoneVerified).toBeFalse();
  });

  it('does not trust a saved number that does not match the verified session', () => {
    portal.get.and.returnValue(of({ data: [lead], hasMore: false, verifiedPhone: '1111111111' }));
    component.mobile = phone;
    component.phoneVerified = true;
    component.checkExistingLeads();
    expect(portal.signOut).toHaveBeenCalledWith('lead');
    expect(component.phoneVerified).toBeFalse();
    expect(dialog.open).not.toHaveBeenCalled();
  });

  it('reports an enquiry lookup failure instead of presenting it as no open enquiries', () => {
    portal.get.and.returnValue(throwError(() => new HttpErrorResponse({ status: 503 })));
    component.mobile = phone;
    component.phoneVerified = true;
    component.checkExistingLeads();
    expect(component.leadCheckFailed).toBeTrue();
    expect(component.error).toContain('could not check');
    expect(dialog.open).not.toHaveBeenCalled();
  });
});
