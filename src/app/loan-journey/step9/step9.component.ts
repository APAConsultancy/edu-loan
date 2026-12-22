import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../common/services/session.service';
import { LoanJourneyService } from '../loan-journey.service';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';

interface Bank {
  Id: number;
  BankName: string | null;
  BankName1?: string | null;
  BankLogoUrl: string | null;
}

@Component({
  selector: 'app-step9',
  imports: [CommonModule, RouterLink, ProgressBarComponent],
  templateUrl: './step9.component.html',
  styleUrl: './step9.component.css'
})
export class Step9Component implements OnInit {
  banks: Bank[] = [];
  failedLogos = new Set<number>();
  isLoading = true;
  loadError = false;
  applicationSubmitted = false;
  constructor(
    private loanJourneyService: LoanJourneyService,
    private sessionService: SessionService
  ) {}

  ngOnInit(): void {
    this.applicationSubmitted = this.sessionService.getItem('applicationSubmitted') === 'true';
    this.loanJourneyService.getBankNames().subscribe({
      next: (banks: Bank[]) => {
        this.banks = banks;
        this.isLoading = false;
      },
      error: error => {
        console.error('Error fetching bank names', error);
        this.loadError = true;
        this.isLoading = false;
      }
    });
  }

  bankName(bank: Bank): string {
    return bank.BankName?.trim() || bank.BankName1?.trim() || 'Other bank';
  }

  finish(): void {
    this.sessionService.removeItem('applicationSubmitted');
  }
}
