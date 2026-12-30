import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgOtpInputModule } from 'ng-otp-input';
import { SessionService } from '../common/services/session.service';
import { Employee, Lead, LeadMessage, PortalKind, PortalService, StatusHistory } from './portal.service';

@Component({
  selector: 'app-portal',
  standalone: true,
  imports: [CommonModule, FormsModule, NgOtpInputModule],
  templateUrl: './portal.component.html',
  styleUrl: './portal.component.css'
})
export class PortalComponent implements OnInit {
  kind: PortalKind = 'lead';
  username = '';
  password = '';
  signedIn = false;
  leadsLoaded = false;
  admin = false;
  staffName = '';
  busy = false;
  error = '';
  notice = '';
  leads: Lead[] = [];
  page = 1;
  hasMore = false;
  selected: Lead | null = null;
  history: StatusHistory[] = [];
  messages: LeadMessage[] = [];
  moreMessages = false;
  message = '';
  statuses: string[] = [];
  employees: Employee[] = [];
  selectedStatus = '';
  selectedEmployee = '';
  search = '';
  statusFilter = '';
  assignmentFilter = '';
  staffMetricFilter = '';
  private filterTimer: ReturnType<typeof setTimeout> | null = null;
  statusMobile = '';
  statusOtp = '';
  statusOtpSent = false;
  statusBusy = false;
  statusError = '';
  statusNotice = '';
  staffMetrics = { total: 0, new: 0, inProgress: 0, completed: 0 };
  statusOtpConfig = {
    allowNumbersOnly: true,
    length: 5,
    isPasswordInput: false,
    disableAutoFocus: false,
    placeholder: '',
    inputStyles: { width: '48px', height: '48px' }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private portal: PortalService,
    private session: SessionService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.kind = this.route.snapshot.data['kind'] === 'staff' ? 'staff' : 'lead';
    this.admin = this.kind === 'staff' && this.session.getItem('portal-staff-role') === 'admin';
    this.staffName = this.session.getItem('portal-staff-name') || '';
    this.signedIn = !!this.portal.token(this.kind);
    if (this.signedIn) {
      this.loadLeads();
      if (this.kind === 'staff') this.loadStaffMetrics();
      this.loadStaffOptions();
    }
  }

  get hasOpen(): boolean {
    return this.leads.some(lead => !this.isClosed(lead));
  }

  get newLeadCount(): number {
    return this.leads.filter(lead => this.isNew(lead)).length;
  }

  get inProgressCount(): number {
    return this.leads.filter(lead => !this.isNew(lead) && !this.isClosed(lead)).length;
  }

  get completedCount(): number {
    return this.leads.filter(lead => this.isClosed(lead)).length;
  }

  get staffStatusCounts(): Array<{ label: string; count: number; icon: string; status: string }> {
    return [
      { label: 'Total Enquiries', count: this.staffMetrics.total, icon: 'fal fa-file-alt', status: '' },
      { label: 'New Enquiries', count: this.staffMetrics.new, icon: 'fal fa-clock', status: 'New enquiry' },
      { label: 'In Progress', count: this.staffMetrics.inProgress, icon: 'fal fa-sync', status: 'in-progress' },
      { label: 'Completed', count: this.staffMetrics.completed, icon: 'fal fa-check', status: 'completed' }
    ];
  }

  get filteredStaffLeads(): Lead[] {
    if (!this.staffMetricFilter) return this.leads;
    if (this.staffMetricFilter === 'in-progress') {
      return this.leads.filter(lead => !this.isNew(lead) && !this.isClosed(lead));
    }
    if (this.staffMetricFilter === 'completed') {
      return this.leads.filter(lead => this.isClosed(lead));
    }
    if (this.staffMetricFilter === 'New enquiry') {
      return this.leads.filter(lead => this.isNew(lead));
    }
    return this.leads;
  }

  isClosed(lead: Lead): boolean {
    return lead.Status === 'Loan Approved' || lead.Status === 'Application Rejected';
  }

  journeyStep(lead: Lead): number {
    if (this.isClosed(lead)) return 3;
    if (lead.Status !== 'New enquiry') return 2;
    return 1;
  }

  isNew(lead: Lead): boolean {
    return !this.isClosed(lead) && (lead.AssignedStaffId == null || lead.Status === 'New enquiry');
  }

  applyFilters(): void {
    if (this.filterTimer) clearTimeout(this.filterTimer);
    this.filterTimer = setTimeout(() => this.loadLeads(), 250);
  }

  clearFilters(): void {
    this.search = '';
    this.statusFilter = '';
    this.assignmentFilter = '';
    this.staffMetricFilter = '';
    this.loadLeads();
  }

  private loadStaffMetrics(): void {
    if (this.kind !== 'staff') return;
    this.portal.get<{ data: { total: number; new: number; inProgress: number; completed: number } }>(
      this.kind,
      '/metrics'
    ).subscribe({
      next: response => this.staffMetrics = response.data,
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && (error.status === 404 || error.status === 500)) {
          this.staffMetrics = {
            total: this.leads.length,
            new: this.leads.filter(lead => this.isNew(lead)).length,
            inProgress: this.leads.filter(lead => !this.isNew(lead) && !this.isClosed(lead)).length,
            completed: this.completedCount
          };
          return;
        }
        this.fail(error);
      }
    });
  }

  filterStaffMetric(status: string): void {
    this.staffMetricFilter = status;
    if (!status) {
      this.statusFilter = '';
      this.loadLeads();
      return;
    }
    if (status === 'in-progress') {
      this.statusFilter = '';
    } else if (status === 'completed') {
      this.statusFilter = '';
    } else {
      this.statusFilter = status;
    }
    this.loadLeads();
  }

  exportLeadsCsv(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const params = new URLSearchParams({
      search: this.search.trim(),
      status: this.statusFilter,
      assignment: this.assignmentFilter,
      metric: this.staffMetricFilter
    });
    this.busy = true;
    this.error = '';
    this.portal.get<{ data: Lead[] }>(this.kind, `/export?${params.toString()}`).subscribe({
      next: result => {
        const leads = result.data.filter(lead => {
          if (this.staffMetricFilter === 'completed') return this.isClosed(lead);
          if (this.staffMetricFilter === 'in-progress') return !this.isNew(lead) && !this.isClosed(lead);
          return true;
        });
        const headers = [
          'Enquiry ID', 'Enquiry Source', 'Name', 'Phone', 'Additional Phone', 'Email', 'Permanent City',
          'Pincode', 'City', 'State', 'Target Intake', 'Gender', 'Date of Birth',
          'Admission Status', 'Country', 'University', 'Degree / Course Type',
          'Program Name', 'Course Duration (Months)', 'Intake', 'Starting Year',
          'Starting Month', 'Loan Amount', 'Loan Type', 'Co-applicant Phone',
          'WhatsApp Phone', 'Approximate Family Income', 'Applied to Other Bank',
          'Test Results',
          'Registration Status', 'Heard About Us', 'Application Status',
          'Assigned Staff', 'Created'
        ];
        const rows = leads.map(lead => {
          return [
            lead.Id,
            lead.JourneySource || 'Unknown',
            lead.Name,
            lead.PhoneNumber,
            lead.AdditionPhoneNumber,
            lead.Email,
            lead.PermanentCity,
            lead.PinCode,
            lead.City,
            lead.State,
            lead.TargetIntake,
            lead.Gender,
            lead.DateOfbirth,
            lead.AdmissionStatus || lead.AdminssionStaus,
            lead.Country,
            lead.UniversityName,
            lead.Degree,
            lead.ProgramName,
            lead.CourseDurationInMonths,
            lead.Intake,
            lead.StartingYear,
            lead.StartingMonth,
            lead.LoanAmount,
            lead.LoanType,
            lead.CoApplicantPhoneNumber,
            lead.WhatsAppPhoneNumber,
            lead.ApproxFamilyIncome,
            lead.AppliedOtherBank,
            lead.TestResults,
            lead.RegistrationStatus,
            lead.HearAboutUsFrom,
            lead.Status,
            lead.AssignedStaffName || 'Unassigned',
            lead.CreatedDate
          ];
        });
        const csv = [headers, ...rows]
          .map(row => row.map(value => {
            const text = String(value ?? '');
            const safe = /^[=+@-]/.test(text) ? `'${text}` : text;
            return `"${safe.replace(/"/g, '""')}"`;
          }).join(','))
          .join('\r\n');
        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `unifund-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        this.busy = false;
      },
      error: error => this.fail(error)
    });
  }

  private loadStaffOptions(): void {
    if (this.kind !== 'staff') return;
    this.portal.get<{ data: string[] }>(this.kind, '/statuses').subscribe({
      next: response => this.statuses = response.data,
      error: error => this.fail(error)
    });
    if (this.admin) {
      this.portal.get<{ data: Employee[] }>(this.kind, '/staff').subscribe({
        next: response => this.employees = response.data,
        error: error => this.fail(error)
      });
    }
  }

  login(): void {
    this.busy = true;
    this.error = '';
    this.portal.login(this.username, this.password).subscribe({
      next: result => {
        this.portal.setToken('staff', result.token);
        this.session.setItem('portal-staff-role', result.user.role);
        this.session.setItem('portal-staff-name', result.user.name);
        this.staffName = result.user.name;
        this.admin = result.user.role === 'admin';
        this.password = '';
        this.signedIn = true;
        this.busy = false;
        this.loadLeads();
        this.loadStaffMetrics();
        this.loadStaffOptions();
      },
      error: error => this.fail(error)
    });
  }

  signOut(): void {
    this.portal.signOut(this.kind);
    this.staffName = '';
    this.signedIn = false;
    this.selected = null;
    this.leads = [];
    this.leadsLoaded = false;
    this.messages = [];
    this.history = [];
    this.notice = '';
    this.error = '';
    this.staffMetrics = { total: 0, new: 0, inProgress: 0, completed: 0 };
  }

  signOutAndGoHome(): void {
    this.signOut();
    if (isPlatformBrowser(this.platformId)) {
      window.sessionStorage.clear();
      window.location.assign('/home');
      return;
    }
    void this.router.navigate(['/home']);
  }

  verifyMobile(): void {
    this.statusError = '';
    this.statusNotice = '';
    const phone = this.statusMobile.replace(/\D/g, '');
    if (!/^[0-9]{10}$/.test(phone)) {
      this.statusError = 'Enter a valid 10-digit mobile number.';
      return;
    }
    this.statusBusy = true;
    this.portal.requestSmsCode(phone).subscribe({
      next: () => {
        this.statusMobile = phone;
        this.statusOtpSent = true;
        this.statusBusy = false;
        this.statusNotice = 'OTP sent to your mobile number.';
      },
      error: error => {
        this.statusBusy = false;
        this.statusError = error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
          ? error.error.message : 'Unable to send OTP. Please try again.';
      }
    });
  }

  verifyStatusOtp(): void {
    this.statusError = '';
    const otp = this.statusOtp.replace(/\D/g, '');
    if (!/^[0-9]{5}$/.test(otp)) {
      this.statusError = 'Enter the 5-digit OTP.';
      return;
    }
    this.statusBusy = true;
    this.portal.verifySmsCode(this.statusMobile, otp).subscribe({
      next: result => {
        this.portal.setToken('lead', result.token);
        this.session.setItem('portal-sms-phone', this.statusMobile);
        this.statusBusy = false;
        this.statusOtp = '';
        this.statusOtpSent = false;
        this.signedIn = true;
        this.loadLeads();
        this.loadStaffOptions();
      },
      error: error => {
        this.statusBusy = false;
        this.statusError = error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
          ? error.error.message : 'Invalid OTP. Please try again.';
      }
    });
  }

  onStatusOtpChange(otp: string): void {
    if (otp.length !== this.statusOtpConfig.length) return;
    this.statusOtp = otp;
    this.verifyStatusOtp();
  }

  changeStatusNumber(): void {
    this.statusOtpSent = false;
    this.statusOtp = '';
    this.statusError = '';
    this.statusNotice = '';
  }

  startFresh(): void {
    this.session.clearJourneyAnswers();
    if (this.portal.token('lead') && this.session.getItem('portal-sms-phone')) {
      this.session.setItem('portal-start-fresh', 'true');
    }
    this.router.navigate(['/step1']);
  }

  loadLeads(more = false): void {
    this.busy = true;
    this.error = '';
    const page = more ? this.page + 1 : 1;
    if (!more) this.leadsLoaded = false;
    const params = new URLSearchParams({
      page: page.toString(),
      search: this.search.trim(),
      status: this.statusFilter,
      assignment: this.assignmentFilter,
      metric: this.staffMetricFilter
    });
    this.portal.get<{ data: Lead[]; hasMore: boolean }>(this.kind, `?${params.toString()}`).subscribe({
      next: result => {
        this.leads = more ? [...this.leads, ...result.data] : result.data;
        this.page = page;
        this.hasMore = result.hasMore;
        this.leadsLoaded = true;
        this.busy = false;
      },
      error: error => this.fail(error)
    });
  }

  openLead(id: number): void {
    this.busy = true;
    this.error = '';
    this.notice = '';
    this.portal.get<{ data: Lead; history: StatusHistory[] }>(this.kind, `/${id}`).subscribe({
      next: result => {
        this.selected = result.data;
        this.history = result.history;
        this.selectedStatus = result.data.Status;
        this.selectedEmployee = result.data.AssignedStaffId?.toString() || '';
        this.messages = [];
        this.busy = false;
        this.loadMessages();
        if (this.kind === 'staff') {
          this.portal.get<{ data: string[] }>(this.kind, '/statuses').subscribe({
            next: response => this.statuses = response.data,
            error: error => this.fail(error)
          });
          if (this.admin) {
            this.portal.get<{ data: Employee[] }>(this.kind, '/staff').subscribe({
              next: response => this.employees = response.data,
              error: error => this.fail(error)
            });
          }
        }
      },
      error: error => this.fail(error)
    });
  }

  loadMessages(): void {
    if (!this.selected) return;
    this.busy = true;
    const after = this.messages.length ? this.messages[this.messages.length - 1].Id : 0;
    this.portal.get<{ data: LeadMessage[]; hasMore: boolean }>(this.kind, `/${this.selected.Id}/messages?after=${after}`).subscribe({
      next: result => {
        this.messages = [...this.messages, ...result.data];
        this.moreMessages = result.hasMore;
        this.busy = false;
      },
      error: error => this.fail(error)
    });
  }

  sendMessage(): void {
    if (!this.selected || !this.message.trim()) return;
    this.busy = true;
    this.error = '';
    this.portal.change<{ data: LeadMessage }>(this.kind, 'post', `/${this.selected.Id}/messages`, { message: this.message }).subscribe({
      next: () => {
        this.message = '';
        this.notice = 'Message sent.';
        this.loadMessages();
      },
      error: error => this.fail(error)
    });
  }

  updateStatus(): void {
    if (!this.selected) return;
    this.busy = true;
    this.portal.change(this.kind, 'patch', `/${this.selected.Id}/status`, { status: this.selectedStatus }).subscribe({
      next: () => {
        const id = this.selected!.Id;
        this.openLead(id);
        this.loadStaffMetrics();
        this.loadStaffMetrics();
      },
      error: error => this.fail(error)
    });
  }

  assign(): void {
    if (!this.selected) return;
    this.busy = true;
    this.portal.change(this.kind, 'patch', `/${this.selected.Id}/assignment`, {
      staffId: this.selectedEmployee ? Number(this.selectedEmployee) : null
    }).subscribe({
      next: () => {
        const id = this.selected!.Id;
        this.openLead(id);
      },
      error: error => this.fail(error)
    });
  }

  backToList(): void {
    this.selected = null;
    this.notice = '';
    this.loadLeads();
  }

  private fail(error: unknown): void {
    this.busy = false;
    if (error instanceof HttpErrorResponse && error.status === 401 && this.signedIn) {
      this.signOut();
      this.error = 'Your session has expired. Please sign in again.';
      return;
    }
    this.error = error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
      ? error.error.message : 'Something went wrong. Please try again.';
  }
}
