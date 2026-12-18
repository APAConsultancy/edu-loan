import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { LoanJourneyService } from './loan-journey.service';
import { HttpService } from '../http.service';

describe('LoanJourneyService', () => {
  let service: LoanJourneyService;
  let httpService: jasmine.SpyObj<HttpService>;

  beforeEach(() => {
    httpService = jasmine.createSpyObj<HttpService>('HttpService', [
      'get',
      'post',
      'postwitheduloanApi',
      'getOTP'
    ]);
    httpService.get.and.returnValue(of({}));
    httpService.post.and.returnValue(of({}));

    TestBed.configureTestingModule({
      providers: [{ provide: HttpService, useValue: httpService }]
    });
    service = TestBed.inject(LoanJourneyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should post contact email to the Swagger connect endpoint', () => {
    const data = { Email: 'test@example.com', Message: 'Hello' };

    service.sendContactUsEmail(data);

    expect(httpService.post).toHaveBeenCalledWith(
      'customer-details/SendContactUsEmail',
      data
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
