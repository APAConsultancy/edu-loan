import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SessionService } from '../../common/services/session.service';
import {AutocompleteLibModule} from 'angular-ng-autocomplete';
import { LoanJourneyService } from '../loan-journey.service';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { TransitionService } from '../../services/transition.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-step5',
  imports: [FormsModule, ReactiveFormsModule, CommonModule, AutocompleteLibModule, ProgressBarComponent],
  templateUrl: './step5.component.html',
  styleUrl: './step5.component.css'
})
export class Step5Component implements OnInit {
  UniversityName = 'UniversityName';
  Universities: { Id: number; UniversityName: string; }[] =[];
  country: string | null = null;
  isTransitioning = false;
  selectedUniversity: any = '';
  confirmedUniversity = '';
  universityError = false;
  universitiesLoadError = false;
  loadingUniversities = false;

  constructor(private router: Router,
    private sessionService: SessionService,
    private loanJourneyService: LoanJourneyService,
    private transitionService: TransitionService
  ) { 
    this.transitionService.isTransitioning$.pipe(takeUntilDestroyed()).subscribe(
      (status) => (this.isTransitioning = status)
    ); 
  }

  ngOnInit(): void {
    this.country = this.sessionService.getItem('selectedCountry');
    if (this.sessionService) {
        this.selectedUniversity = this.sessionService.getItem('selectedUniversity') || '';
        this.confirmedUniversity = this.selectedUniversity;
    }
    this.getUniversities();
    // this.country = this.sessionService.getItem('selectedCountry');
    // if (this.country) {
    //   this.getUniversityDetails(this.country);
    // }
  }

  onUniversityChange() {
    this.nextStep();
  }

  nextStep() {
    if (!this.confirmedUniversity) {
      this.universityError = true;
      return;
    }
    this.transitionService.startTransition(() => {
    this.router.navigate(['/step6']);
    });
  }

  previousStep() {
    this.router.navigate(['/step4']);
  }

  selectEvent(item: any) {
    if (this.isTransitioning || !item?.UniversityName) {
      return;
    }
    this.selectedUniversity = item.UniversityName;
    this.confirmedUniversity = item.UniversityName;
    this.universityError = false;
    this.sessionService.setItem('selectedUniversity', this.confirmedUniversity);
    this.nextStep();
  }

  onChangeSearch(val: string) {
    if (val !== this.confirmedUniversity) {
      this.confirmedUniversity = '';
      this.sessionService.removeItem('selectedUniversity');
    }
    this.universityError = false;
  }
  
  onFocused(e : any){
    // do something when input is focused
  }

  // getUniversityDetails(countryName: string): void {
  //   this.loanJourneyService.getUniversityDetailsByCountryName(countryName).subscribe(
  //     (response) => {
  //       console.log('University details:', response);
  //       this.Universities = response;
  //     },
  //     (error) => {
  //       console.error('Error fetching university details', error);
  //     }
  //   );
  // }

  getUniversities(): void {
    const universitiesData = this.sessionService.getItem('universities');
    if (universitiesData) {
      this.Universities = JSON.parse(universitiesData);
    } else {
      // Fetch universities data if not available in session
      if (this.country) {
        this.loadingUniversities = true;
        this.universitiesLoadError = false;
        this.loanJourneyService.getUniversityDetailsByCountryName(this.country).subscribe(
        (response) => {
          this.loadingUniversities = false;
          this.Universities = [...response, { Id: -1, UniversityName: 'Other' }];
          this.sessionService.setItem('universities', JSON.stringify(this.Universities));
        },
        (error: HttpErrorResponse) => {
          this.loadingUniversities = false;
          console.error('Error fetching universities', error);
          this.Universities = [{ Id: -1, UniversityName: 'Other' }];
          this.universitiesLoadError = error.status !== 404;
        });
      }
    }
  }
}

