import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { API_BASE_URL } from '../api.config';
import { SessionService } from '../common/services/session.service';

export type PortalKind = 'lead' | 'staff';

export interface Lead {
  Id: number;
  Name: string | null;
  PhoneNumber: string;
  AdditionPhoneNumber?: string | null;
  Email: string | null;
  PermanentCity?: string | null;
  PinCode?: string | null;
  City: string | null;
  State?: string | null;
  TargetIntake?: string | null;
  Gender?: string | null;
  DateOfbirth?: string | null;
  UniversityName: string | null;
  Country: string | null;
  LoanAmount: string | null;
  LoanType?: string | null;
  Degree?: string | null;
  ProgramName?: string | null;
  Intake?: string | null;
  StartingYear?: number | null;
  StartingMonth?: string | null;
  CourseDurationInMonths?: number | null;
  AdmissionStatus?: string | null;
  AdminssionStaus?: string | null;
  CreatedDate: string | null;
  CoApplicantPhoneNumber?: string | null;
  WhatsAppPhoneNumber?: string | null;
  ApproxFamilyIncome?: string | null;
  AppliedOtherBank?: string | null;
  TestResults?: string | null;
  JourneySource?: 'Complete Loan Journey' | 'Quick Loan Journey' | string | null;
  RegistrationStatus?: string | null;
  HearAboutUsFrom?: string | null;
  Status: string;
  AssignedStaffId: number | null;
  AssignedStaffName: string | null;
  LastMessageAt?: string | null;
  HasNewMessage?: boolean | number | null;
}

export interface LeadMessage {
  Id: number;
  AuthorType: string;
  AuthorName: string;
  Message: string;
  CreatedAt: string;
}

export interface StatusHistory {
  OldValue: string | null;
  NewValue: string;
  CreatedAt: string;
}

export interface Employee {
  Id: number;
  DisplayName: string;
}

export interface StaffUser {
  id: number;
  role: 'admin' | 'employee';
  name: string;
}

@Injectable({ providedIn: 'root' })
export class PortalService {
  private readonly base = `${API_BASE_URL}/portal`;

  constructor(private http: HttpClient, private session: SessionService) {}

  token(kind: PortalKind): string | null {
    return this.session.getItem(`portal-${kind}-token`);
  }

  setToken(kind: PortalKind, token: string): void {
    this.session.setItem(`portal-${kind}-token`, token);
  }

  signOut(kind: PortalKind): void {
    this.session.removeItem(`portal-${kind}-token`);
    if (kind === 'staff') {
      this.session.removeItem('portal-staff-role');
      this.session.removeItem('portal-staff-name');
    }
    if (kind === 'lead') {
      this.session.removeItem('portal-sms-phone');
      this.session.removeItem('portal-start-fresh');
    }
  }

  requestSmsCode(phone: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.base}/auth/sms/request`, { phone });
  }

  verifySmsCode(phone: string, code: string): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(`${this.base}/auth/sms/verify`, { phone, code });
  }

  login(username: string, password: string): Observable<{ token: string; user: StaffUser }> {
    return this.http.post<{ token: string; user: StaffUser }>(`${this.base}/auth/staff/login`, { username, password });
  }

  get<T>(kind: PortalKind, path: string): Observable<T> {
    const token = this.token(kind);
    if (!token) return throwError(() => new Error('Please sign in again.'));
    return this.http.get<T>(`${this.base}/leads${path}`, {
      headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
    });
  }

  change<T>(kind: PortalKind, method: 'post' | 'patch', path: string, body: object): Observable<T> {
    const token = this.token(kind);
    if (!token) return throwError(() => new Error('Please sign in again.'));
    const options = { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) };
    return method === 'post'
      ? this.http.post<T>(`${this.base}/leads${path}`, body, options)
      : this.http.patch<T>(`${this.base}/leads${path}`, body, options);
  }
}
