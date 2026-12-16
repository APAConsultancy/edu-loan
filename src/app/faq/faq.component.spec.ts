import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { Subject } from 'rxjs';
import { LoanJourneyService } from '../loan-journey/loan-journey.service';

import { FaqComponent } from './faq.component';

describe('FaqComponent', () => {
  let component: FaqComponent;
  let fixture: ComponentFixture<FaqComponent>;
  let sendResult: Subject<any>;
  let sendContactUsEmail: jasmine.Spy;

  beforeEach(async () => {
    sendResult = new Subject<any>();
    sendContactUsEmail = jasmine.createSpy('sendContactUsEmail').and.returnValue(sendResult);
    await TestBed.configureTestingModule({
      imports: [FaqComponent],
      providers: [{ provide: LoanJourneyService, useValue: { sendContactUsEmail } }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaqComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends a question only once and resets after success', () => {
    const form = { invalid: false, resetForm: jasmine.createSpy('resetForm') } as unknown as NgForm;
    component.question = { name: 'Student', email: 'student@example.com', message: 'A question' };
    component.sendQuestion(form);
    component.sendQuestion(form);
    expect(sendContactUsEmail).toHaveBeenCalledTimes(1);
    sendResult.next({});
    expect(form.resetForm).toHaveBeenCalled();
    expect(component.statusMessage).toContain('sent');
  });

  it('keeps the question on failure', () => {
    const form = { invalid: false, resetForm: jasmine.createSpy('resetForm') } as unknown as NgForm;
    component.sendQuestion(form);
    sendResult.error(new Error('unavailable'));
    expect(form.resetForm).not.toHaveBeenCalled();
    expect(component.isSending).toBeFalse();
    expect(component.statusMessage).toContain('could not be sent');
  });
});
