import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { LoanJourneyService } from '../loan-journey/loan-journey.service';

import { ContactUsComponent } from './contact-us.component';

describe('ContactUsComponent', () => {
  let component: ContactUsComponent;
  let fixture: ComponentFixture<ContactUsComponent>;
  let sendContactUsEmail: jasmine.Spy;

  beforeEach(async () => {
    sendContactUsEmail = jasmine.createSpy('sendContactUsEmail').and.returnValue(new Subject());
    await TestBed.configureTestingModule({
      imports: [ContactUsComponent],
      providers: [
        provideHttpClient(),
        { provide: LoanJourneyService, useValue: { sendContactUsEmail } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContactUsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('submits the current mobile-based contact form', () => {
    component.form = {
      firstName: 'Test', lastName: 'Student', mobile: '9876543210',
      subject: 'Question', message: 'Hello'
    };
    component.onSubmit();
    expect(sendContactUsEmail).toHaveBeenCalledWith({
      FirstName: 'Test', LastName: 'Student', Email: '9876543210',
      Subject: 'Question', Message: 'Hello'
    });
    expect(component.isSubmitting).toBeTrue();
  });
});
