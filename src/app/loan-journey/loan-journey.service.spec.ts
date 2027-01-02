import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { LoanJourneyService } from './loan-journey.service';
import { HttpService } from '../http.service';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

describe('LoanJourneyService', () => {
  let service: LoanJourneyService;
  let httpService: jasmine.SpyObj<HttpService>;

  beforeEach(() => {
    httpService = jasmine.createSpyObj<HttpService>('HttpService', [
      'get',
      'post'
    ]);
    httpService.get.and.returnValue(of({}));
    httpService.post.and.returnValue(of({}));

    TestBed.configureTestingModule({
      providers: [
        { provide: HttpService, useValue: httpService },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(LoanJourneyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('loads country universities from the deployed API', () => {
    service.getUniversityDetailsByCountryName('Canada').subscribe();
    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne(
      'https://theunifund-api-v2-b7bydfhtfrgzbpbx.centralindia-01.azurewebsites.net/api/v1/universities/DetailsByCountryName?countryName=Canada'
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);
    http.verify();
  });

  it('maps all-country university records to the step five shape', () => {
    let universities: { Id: number; UniversityName: string }[] = [];
    service.getUniversityDetailsByCountryName('Others').subscribe(result => universities = result);
    const request = TestBed.inject(HttpTestingController).expectOne(
      'https://theunifund-api-v2-b7bydfhtfrgzbpbx.centralindia-01.azurewebsites.net/api/v1/universities'
    );
    request.flush({ data: [{ Id: 1, InstituteName: 'Example University' }] });
    expect(universities).toEqual([{ Id: 1, UniversityName: 'Example University' }]);
  });

  it('looks up an Indian PIN code using the public postal API', () => {
    let city: string | null | undefined;
    service.getCityName('110001').subscribe(result => city = result?.District);
    const request = TestBed.inject(HttpTestingController)
      .expectOne('https://api.postalpincode.in/pincode/110001');
    request.flush([{ Status: 'Success', PostOffice: [{ District: 'New Delhi' }] }]);
    expect(city).toBe('New Delhi');
  });

  it('returns no result for an unknown PIN and reports malformed responses', () => {
    const http = TestBed.inject(HttpTestingController);
    let result: unknown = 'pending';
    service.getCityName('000000').subscribe(value => result = value);
    http.expectOne('https://api.postalpincode.in/pincode/000000')
      .flush([{ Status: 'Error', Message: 'No records found', PostOffice: null }]);
    expect(result).toBeNull();

    let failed = false;
    service.getCityName('110001').subscribe({ error: () => failed = true });
    http.expectOne('https://api.postalpincode.in/pincode/110001').flush({});
    expect(failed).toBeTrue();
    http.verify();
  });

  it('should post contact email to the Swagger connect endpoint', () => {
    const data = { Email: 'test@example.com', Message: 'Hello' };

    service.sendContactUsEmail(data);

    expect(httpService.post).toHaveBeenCalledWith(
      'customer-details/SendContactUsEmail',
      data
    );
  });

  it('submits pre-enquiry details using the public POST endpoint', () => {
    service.savePreDetails('9876543210', 'Verified', 'friends').subscribe();
    expect(httpService.post).toHaveBeenCalledWith(
      'pre-customer-details/AddPreDetails?phoneNumber=9876543210&status=Verified&hearAboutUs=friends',
      null
    );
  });

  it('should post already-applied details to the Swagger endpoint', () => {
    service.addAlreadyAppliedDetails('9876543210', ['HDFC Bank', 'SBI']);

    expect(httpService.post).toHaveBeenCalledWith(
      'customer-details/AddAlreadyAppliedDetails?phoneNumber=9876543210&bankName=HDFC%20Bank%2CSBI',
      null
    );
  });
});
