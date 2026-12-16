import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { LoanJourneyService } from '../loan-journey/loan-journey.service';

@Component({
  selector: 'app-faq',
  imports: [FormsModule],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.css'
})
export class FaqComponent {
  question = { name: '', email: '', message: '' };
  isSending = false;
  statusMessage = '';

  constructor(private loanJourneyService: LoanJourneyService) {}

  sendQuestion(form: NgForm): void {
    if (form.invalid || this.isSending) {
      return;
    }
    this.isSending = true;
    this.statusMessage = '';
    this.loanJourneyService.sendContactUsEmail({
      FirstName: this.question.name,
      LastName: '',
      Email: this.question.email,
      Subject: `FAQ question Message: - ${this.question.message}`,
      Message: ''
    }).subscribe({
      next: () => {
        this.isSending = false;
        this.statusMessage = 'Your question has been sent.';
        form.resetForm();
      },
      error: () => {
        this.isSending = false;
        this.statusMessage = 'Your question could not be sent. Please try again.';
      }
    });
  }
}
