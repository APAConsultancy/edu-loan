import { Component,ViewChild,ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder,FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { LoanJourneyService } from '../loan-journey/loan-journey.service';


@Component({
  selector: 'app-connect-with-us',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './connect-with-us.component.html',
  styleUrls: ['./connect-with-us.component.css']
})
export class ConnectWithUsComponent {
 contactForm: FormGroup;
 submitted = false;
 submitting = false;
 leadId = '';
minMonth: string = '';
maxMonth: string = '';
@ViewChild('realMonthInput') realMonthInput!: ElementRef;
displayMonth: string = '';
currentYear: number=new Date().getFullYear();

ngOnInit(): void {

  const today = new Date();
  // Minimum month = current month (YYYY-MM)
  this.minMonth = today.toISOString().slice(0, 7);
  // Maximum month = December next year
  const nextYear = today.getFullYear() + 1;
  this.maxMonth = `${nextYear}-12`;
}
  constructor(
    private fb: FormBuilder,
    private loanJourneyService: LoanJourneyService
  ) {
    this.contactForm = this.fb.group({
      fullName: ['', Validators.required],
      phoneNo: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      email: ['', [Validators.required, Validators.email]],
      countryOfStudy: ['', Validators.required],
      courseType: ['', Validators.required],
      loanAmount: ['', Validators.required],
      consent: [false, Validators.requiredTrue]
    });
  }

 allowOnlyNumbers(event: KeyboardEvent) {
  const allowedKeys = [
    'Backspace', 'ArrowLeft', 'ArrowRight', 'Delete', 'Tab'
  ];
  if (allowedKeys.includes(event.key)) {
    return; // allow navigation and editing keys
  }
  if (!/^[0-9]$/.test(event.key)) {
    event.preventDefault();  // block anything except digits
  }
}
preventPasteNonNumeric(event: ClipboardEvent) {
  const pasteData = event.clipboardData?.getData('text') || '';
  if (!/^[0-9]*$/.test(pasteData)) {
    event.preventDefault();
  }
}
isInvalid(controlName: string) {
  const control = this.contactForm.get(controlName);
  return control?.touched && control?.invalid;
}

openNativePicker() {
  this.realMonthInput.nativeElement.showPicker(); // opens browser's month picker
}

updateMonthDisplay(event: any) {
  const value = event.target.value;  // format: YYYY-MM
  if (!value) return;

  const [year, month] = value.split('-');
  const date = new Date(Number(year), Number(month) - 1);

  this.displayMonth = date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
}
  onSubmit(): void {
    if (this.contactForm.invalid || this.submitting) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.loanJourneyService.submitQuickEnquiry(this.contactForm.value)
      .subscribe({
        next: (res: any) => {
          this.submitted = true;
          this.submitting = false;
          this.leadId = res?.leadId || '';
          this.contactForm.reset();
        },
        error: (err) => {
          this.submitting = false;
          Swal.fire({
            title: 'Error!',
            text: err?.error?.message || 'Something went wrong. Please try again later.',
            icon: 'error'
          });
        }
      });
  }

}
