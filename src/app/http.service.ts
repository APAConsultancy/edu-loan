import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HttpService {

   //private apiUrl = 'https://devapi.theunifund.com'; // Replace with your API URL
  //private apiUrl = 'https://theunifund.com/unifundapi'; 
  private apiUrl = 'https://theunifund-api-v2-b7bydfhtfrgzbpbx.centralindia-01.azurewebsites.net';
  //private apiUrl = 'https://localhost:44365/';
  //private apiUrlEduLoan = 'http://ecommapi.eduloanexpert.com';
  private apiUrlEduLoan = 'https://localhost:44367';
  constructor(private http: HttpClient) { }

  // GET method
  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}/${endpoint}`);
  }

  // POST method
  post<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }
// POST method
  postwitheduloanApi<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrlEduLoan}/${endpoint}`, data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }
  // PUT method
  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}/${endpoint}`, data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // DELETE method
  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}/${endpoint}`);
  }

  // GET method
  getOTP<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${endpoint}`);
  }
}