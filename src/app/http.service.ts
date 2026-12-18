import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL, API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root'
})
export class HttpService {

  constructor(private http: HttpClient) { }

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(this.createUrl(endpoint));
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(this.createUrl(endpoint), data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  postwitheduloanApi<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${API_CONFIG.eduLoanHost}/${endpoint.replace(/^\/+/, '')}`, data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(this.createUrl(endpoint), data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(this.createUrl(endpoint));
  }

  getOTP<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${endpoint}`);
  }

  private createUrl(endpoint: string): string {
    return `${API_BASE_URL}/${endpoint.replace(/^\/+/, '')}`;
  }
}