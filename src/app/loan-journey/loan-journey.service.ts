import { Injectable } from '@angular/core';
import { map, Observable, timeout } from 'rxjs';
import { HttpService } from '../http.service';
import { API_ENDPOINTS } from '../api.config';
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


    // Method to send message with dynamic 'to' and 'text' parameters
    sendMessage(to: string, text: string): Observable<any> {
      const url = `https://api.st-messaging.com/fe/api/v1/send?username=Unifnd60.trans&password=F4cH8&unicode=false&from=UNIFNS&to=${to}&text=${text}&dltContentId=1007277823304675946&dltPrincipalEntityId=1001665167758700932`;
  
      //const url = `https://api.st-messaging.com/fe/api/v1/send?username=smtdsy54.trans&password=xlVJu&unicode=false&from=STMREG&to=${to}&text=${encodeURIComponent(text)}&dltContentId=1207173253232223351&dltPrincipalEntityId=1201170019608954004`;
      return this.httpService.getOTP<any>(url);
    }

  savePreDetails(phoneNumber: string, status: string, hearAboutUs: string): Observable<any> {
    const endpoint = `${API_ENDPOINTS.addPreDetails}?phoneNumber=${encodeURIComponent(phoneNumber)}&status=${encodeURIComponent(status)}&hearAboutUs=${encodeURIComponent(hearAboutUs)}`;
    return this.httpService.get<any>(endpoint);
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

  sendContactUsEmailNew(data: any): Observable<any> {
    const endpoint = `api/email`;
    return this.httpService.postwitheduloanApi<any>(endpoint, data);
  }

  addAlreadyAppliedDetails(phoneNumber: string, bankName: string[]): Observable<any> {
    const url = `${API_ENDPOINTS.addAlreadyAppliedDetails}?phoneNumber=${encodeURIComponent(phoneNumber)}&bankName=${encodeURIComponent(bankName.join(','))}`;
    return this.httpService.post<any>(url, null);
  }

  getUniversityDetailsByCountryName(countryName: string): Observable<University[]> {
    return this.http.get<University[]>('/api/universities', { params: { countryName } });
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
