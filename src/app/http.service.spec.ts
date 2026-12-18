import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { HttpService } from './http.service';
import { API_BASE_URL } from './api.config';

describe('HttpService', () => {
  let service: HttpService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(HttpService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should prepend the configured API version once', () => {
    service.get('customer-details/AddCustomerDetails').subscribe();

    const request = httpTesting.expectOne(
      `${API_BASE_URL}/customer-details/AddCustomerDetails`
    );
    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  afterEach(() => {
    httpTesting.verify();
  });
});
