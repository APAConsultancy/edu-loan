import { Injectable } from '@angular/core';
import { map, Observable, timeout } from 'rxjs';
import { HttpService } from '../http.service';
import { API_BASE_URL, API_ENDPOINTS } from '../api.config';
import { HttpClient } from '@angular/common/http';

export interface University {
  Id: number;
  UniversityName: string;
}

export interface PinCodeLocation {
  District: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class LoanJourneyService {

  constructor(
    private httpService: HttpService,
    private http: HttpClient,
  ) { }

  savePreDetails(phoneNumber: string, status: string, hearAboutUs: string): Observable<any> {
    const endpoint = `${API_ENDPOINTS.addPreDetails}?phoneNumber=${encodeURIComponent(phoneNumber)}&status=${encodeURIComponent(status)}&hearAboutUs=${encodeURIComponent(hearAboutUs)}`;
    return this.httpService.post<any>(endpoint, null);
  }

  saveCustomerDetails(data: any): Observable<{ success: boolean }> {
    return this.httpService.post<{ success: boolean }>(API_ENDPOINTS.addCustomerDetails, data);
  }

  sendContactUsEmail(data: any): Observable<any> {
    return this.httpService.post<any>(API_ENDPOINTS.sendContactUsEmail, data);
  }

  submitConnectEnquiry(data: any): Observable<any> {
    return this.httpService.post<any>(API_ENDPOINTS.submitConnectEnquiry, data);
  }

  submitQuickEnquiry(data: any): Observable<any> {
    return this.httpService.post<any>(API_ENDPOINTS.submitConnectEnquiry, data);
  }

  addAlreadyAppliedDetails(phoneNumber: string, bankName: string[]): Observable<any> {
    const url = `${API_ENDPOINTS.addAlreadyAppliedDetails}?phoneNumber=${encodeURIComponent(phoneNumber)}&bankName=${encodeURIComponent(bankName.join(','))}`;
    return this.httpService.post<any>(url, null);
  }

  getUniversityDetailsByCountryName(countryName: string): Observable<University[]> {
    const apiCountry = countryName === 'UK' ? 'United Kingdom' : countryName === 'US' ? 'USA' : countryName;
    const endpoint = countryName === 'Others'
      ? `${API_BASE_URL}/universities`
      : `${API_BASE_URL}/universities/DetailsByCountryName`;

    return this.http.get<University[] | { data: Array<{ Id: number; InstituteName: string }> }>(
      endpoint,
      countryName === 'Others' ? {} : { params: { countryName: apiCountry } }
    ).pipe(
      map(result => Array.isArray(result)
        ? result
        : result.data.map(item => ({
            Id: item.Id,
            UniversityName: item.InstituteName
          })))
    );
  }

  getBankNames(): Observable<any> {
    return this.httpService.get<any>(API_ENDPOINTS.bankNames);
  }

  getCityName(pinCode: string): Observable<PinCodeLocation | null> {
    return this.http.get<unknown>(`https://api.postalpincode.in/pincode/${encodeURIComponent(pinCode)}`).pipe(
      timeout(10000),
      map(result => {
        if (!Array.isArray(result)) {
          throw new Error('Invalid postal lookup response');
        }
        const response: unknown = result[0];
        if (!response || typeof response !== 'object' || !('Status' in response)) {
          throw new Error('Invalid postal lookup response');
        }
        if (response.Status === 'Error' && 'Message' in response && response.Message === 'No records found') {
          return null;
        }
        if (response.Status !== 'Success' || !('PostOffice' in response) || !Array.isArray(response.PostOffice)) {
          throw new Error('Postal lookup failed');
        }
        const offices: unknown[] = response.PostOffice;
        const office = offices.find((item): item is { District: string } =>
          item !== null && typeof item === 'object' && 'District' in item &&
          typeof item.District === 'string' && item.District.trim().length > 0
        );
        return office ? { District: office.District.trim() } : null;
      })
    );
  }
}
