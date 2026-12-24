import { Component } from '@angular/core';
import { FormsModule , ReactiveFormsModule, FormControl  } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loanamountcalcpopup',
  imports: [FormsModule,CommonModule,ReactiveFormsModule],
  templateUrl: './loanamountcalcpopup.component.html',
  styleUrl: './loanamountcalcpopup.component.css'
})
export class LoanamountcalcpopupComponent {
  ngOnInit() {
    if(typeof window !== 'undefined'){
    window.scrollTo(0, 0); // Ensure the page scrolls to top on load
    }
  }
  tutionFee: number = 0;
  accomodation: number = 0;
  booksOther: number = 0;
  travelInsurance: number = 0;
  miscellaneous: number = 0;
  selffunding: number = 0;

  totalFunding: number = 0;
  loanAmountRequired: number = 0;
  coveredPercentage: number = 0;
  totalCost: number = 0;
  calculateLoanAmount() {
    const values = [this.tutionFee, this.accomodation, this.booksOther, this.travelInsurance, this.miscellaneous, this.selffunding];
    values.forEach((value, index) => {
      if (!Number.isFinite(value) || value < 0) {
        if (index === 5) this.selffunding = 0;
        else if (index === 0) this.tutionFee = 0;
        else if (index === 1) this.accomodation = 0;
        else if (index === 2) this.booksOther = 0;
        else if (index === 3) this.travelInsurance = 0;
        else this.miscellaneous = 0;
      }
    });
    this.totalCost = this.tutionFee + this.accomodation + this.booksOther + this.travelInsurance + this.miscellaneous;
    this.totalFunding = this.selffunding;
    this.loanAmountRequired = Math.max(this.totalCost - this.totalFunding, 0);
    this.coveredPercentage = this.totalCost > 0 ? Math.min((this.totalFunding / this.totalCost) * 100, 100) : 0;
  }

  resetValues() {
    this.tutionFee = 0;
    this.accomodation = 0;
    this.booksOther = 0;
    this.travelInsurance = 0;
    this.miscellaneous = 0;
    this.selffunding =0;
    this.calculateLoanAmount();
  }  
}
