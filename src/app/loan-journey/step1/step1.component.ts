import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgOtpInputComponent, NgOtpInputModule } from 'ng-otp-input';
import { SessionService } from '../../common/services/session.service';
import { Lead, PortalService } from '../../portal/portal.service';
import { LoanJourneyService } from '../loan-journey.service';
import { LeadChoiceDialogComponent } from './lead-choice-dialog.component';

@Component({
  selector: 'app-step1',
  imports: [ReactiveFormsModule, FormsModule, CommonModule, NgOtpInputModule],
  templateUrl: './step1.component.html',
  styleUrl: './step1.component.css'
})
export class Step1Component implements OnInit {
  @ViewChild('ngOtpInput') private ngOtpInput?: NgOtpInputComponent;
  public stepOneForm: FormGroup;
  showOtpComponent = false;
  showMobileComponent = false;
  phoneVerified = false;
  busy = false;
  checkingLeads = false;
  leadCheckFailed = false;
  startFreshRequested = false;
  error = '';
  notice = '';
  mobile = '';
  config = {
    allowNumbersOnly: true,
    length: 5,
    isPasswordInput: false,
    disableAutoFocus: false,
    placeholder: '',
    inputStyles: { width: '50px', height: '50px' }
  };

  constructor(
    private fb: FormBuilder,
    public dialog: MatDialog,
    private router: Router,
    private loanJourneyService: LoanJourneyService,
    private portal: PortalService,
    private sessionService: SessionService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.stepOneForm = this.fb.group({
      mobileno: ['', [Validators.required, Validators.pattern(/^\d{10}$/), this.onlyDigitsValidator]],
      source: ['']
    });
  }

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.scrollTo(0, 0);
    const phone = this.sessionService.getItem('portal-sms-phone');
    if (phone && this.portal.token('lead')) {
      this.mobile = phone;
      this.stepOneForm.patchValue({ mobileno: phone });
      this.phoneVerified = true;
      this.startFreshRequested = this.sessionService.getItem('portal-start-fresh') === 'true';
      this.sessionService.removeItem('portal-start-fresh');
      this.checkExistingLeads();
    }
  }

  getOTP(): void {
    if (this.stepOneForm.controls['mobileno'].invalid || this.busy || this.phoneVerified) return;
    const phone: string = this.stepOneForm.get('mobileno')?.value;
    this.busy = true;
    this.error = '';
    this.notice = '';
    this.portal.requestSmsCode(phone).subscribe({
      next: response => {
        const previousMobile = this.sessionService.getItem('mobile');
        if (previousMobile && previousMobile !== phone) this.sessionService.removeAll();
        this.portal.signOut('lead');
        this.mobile = phone;
        this.sessionService.removeItem('applicationSubmitted');
        this.sessionService.setItem('mobile', phone);
        this.ngOtpInput?.setValue('');
        this.showOtpComponent = true;
        this.phoneVerified = false;
        this.showMobileComponent = false;
        this.notice = response.message;
        this.busy = false;
      },
      error: error => this.fail(error)
    });
  }

  onOtpChange(otp: string): void {
    if (otp?.length !== this.config.length || this.busy) return;
    this.busy = true;
    this.error = '';
    this.portal.verifySmsCode(this.mobile, otp).subscribe({
      next: response => {
        this.portal.setToken('lead', response.token);
        this.sessionService.setItem('portal-sms-phone', this.mobile);
        this.phoneVerified = true;
        this.showOtpComponent = false;
        this.notice = '';
        this.busy = false;
        this.checkExistingLeads();
      },
      error: error => this.fail(error)
    });
  }

  checkExistingLeads(): void {
    this.checkingLeads = true;
    this.leadCheckFailed = false;
    this.error = '';
    this.portal.get<{ data: Lead[]; hasMore: boolean; verifiedPhone?: string }>('lead', '?page=1').subscribe({
      next: result => {
        this.checkingLeads = false;
        if (result.verifiedPhone !== this.mobile) {
          this.portal.signOut('lead');
          this.phoneVerified = false;
          this.showMobileComponent = false;
          this.error = 'Please verify your mobile number again.';
          return;
        }
        this.showMobileComponent = true;
        const open = result.data.find(lead => lead.Status !== 'Loan Approved' && lead.Status !== 'Application Rejected');
        if (!open || this.startFreshRequested) {
          this.startFreshRequested = false;
          return;
        }
        const isMobile = isPlatformBrowser(this.platformId) && window.matchMedia('(max-width: 680px)').matches;
        this.dialog.open(LeadChoiceDialogComponent, {
          data: open,
          disableClose: true,
          width: isMobile ? '100vw' : '760px',
          maxWidth: isMobile ? '100vw' : 'min(760px, calc(100vw - 32px))',
          height: 'auto',
          maxHeight: 'calc(100dvh - 32px)',
          hasBackdrop: true,
          backdropClass: isMobile ? 'enquiry-bottom-sheet-backdrop' : 'cdk-overlay-dark-backdrop',
          panelClass: isMobile
            ? ['enquiry-choice-panel', 'enquiry-bottom-sheet-panel']
            : ['enquiry-choice-panel'],
          autoFocus: false,
          restoreFocus: false
        }).afterClosed().subscribe(choice => {
          if (choice === 'track') {
            this.trackEnquiries();
          } else if (choice === 'new') {
            this.sessionService.clearJourneyAnswers();
          }
        });
      },
      error: error => {
        this.checkingLeads = false;
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.portal.signOut('lead');
          this.phoneVerified = false;
          this.showMobileComponent = false;
          this.error = 'Your session has expired. Please verify your mobile number again.';
          return;
        }
        this.leadCheckFailed = true;
        this.showMobileComponent = true;
        this.error = 'We could not check for existing enquiries. Please retry, or proceed with a new enquiry.';
      }
    });
  }

  changeNumber(): void {
    this.portal.signOut('lead');
    this.phoneVerified = false;
    this.showOtpComponent = false;
    this.showMobileComponent = false;
    this.leadCheckFailed = false;
    this.error = '';
    this.notice = '';
    this.mobile = '';
  }

  nextStep(): void {
    if (!this.phoneVerified || this.checkingLeads) return;
    const source = this.stepOneForm.get('source')?.value;
    this.loanJourneyService.savePreDetails(this.mobile, 'Verified', source).subscribe({
      error: error => console.error('Unable to save pre-enquiry details:', error)
    });
    this.router.navigate(['/step2']);
  }

  trackEnquiries(): void {
    this.router.navigate(['/track']);
  }

  onlyDigitsValidator(control: AbstractControl): ValidationErrors | null {
    return /^\d+$/.test(control.value) ? null : { invalidNumber: true };
  }

  private fail(error: unknown): void {
    this.busy = false;
    this.error = error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
      ? error.error.message : 'Something went wrong. Please try again.';
  }
}
