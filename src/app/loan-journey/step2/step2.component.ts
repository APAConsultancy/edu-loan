import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SessionService } from '../../common/services/session.service';
import { NgModule } from '@angular/core';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { LoanJourneyService } from '../loan-journey.service';
import { TransitionService } from '../../services/transition.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({
  selector: 'app-step2',
  imports: [ReactiveFormsModule, FormsModule, CommonModule, ProgressBarComponent],
  // providers: [SessionService],
  templateUrl: './step2.component.html',
  styleUrl: './step2.component.css'
})
export class Step2Component  implements OnInit {
  public stepOneForm: FormGroup;
  currentStep: number = 1;
  isTransitioning = false;
  
  countries = [
    { name: 'UK', image: 'assets/media/images/uk.png' },
    { name: 'US', image: 'assets/media/images/us.png' },
    { name: 'Australia', image: 'assets/media/images/australia.png' },
    { name: 'Canada', image: 'assets/media/images/canada.png' },
    { name: 'New Zealand', image: 'assets/media/images/new-zealand.png' },
    { name: 'Germany', image: 'assets/media/images/germany.png' },
    { name: 'India', image: 'assets/media/images/india.png' },
    { name: 'Ireland', image: 'assets/media/images/ireland.png' },
    { name: 'Others', image: 'assets/media/images/globe.jpg' },
    // { name: 'Singapore', image: 'assets/media/images/singapore.png' }
  ];
  Universities: { Id: number; UniversityName: string; }[] =[];

  selectedCountry: string = '';
  universityName: string = '';
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private sessionService: SessionService,
    private loanJourneyService: LoanJourneyService,
    private transitionService: TransitionService
  ) {
    this.stepOneForm = this.fb.group({
      mobileno: this.fb.control('', Validators.required)
    });
    this.transitionService.isTransitioning$.pipe(takeUntilDestroyed()).subscribe(
      (status) => (this.isTransitioning = status)
    );
  }

  ngOnInit(): void {
    this.sortCountries();
    if (this.sessionService) {
      const selectedCountry = this.sessionService.getItem('selectedCountry');
      if (selectedCountry) {
        this.selectedCountry = selectedCountry;
      }
    }
  }

  stepOneSubmit() {
    this.sessionService.setItem('selectedCountry', this.selectedCountry);
    this.getUniversityDetails(this.selectedCountry);
  }

  selectCountry(country: any) {
    if (this.isTransitioning) {
      return;
    }
    if (this.sessionService.getItem('selectedCountry') !== country.name) {
      this.sessionService.removeItem('universities');
      this.sessionService.removeItem('selectedUniversity');
    }
    this.selectedCountry = country.name;
    this.sessionService.setItem('selectedCountry', this.selectedCountry);
    this.stepOneSubmit();
    this.goToStep3();
  }

  sortCountries() {
    this.countries = this.countries
      .filter(country => country.name !== 'Others')
      .sort((a, b) => a.name.localeCompare(b.name))
      .concat(this.countries.filter(country => country.name === 'Others'));
  }

  nextStep() {
    this.transitionService.startTransition(() => {
    this.router.navigate(['/step3']);
  });
  }

  previousStep() {
    this.router.navigate(['/step1']);
  }

  goToStep3(): void {
    this.nextStep();
  }

  getUniversityDetails(countryName: string): void {
    this.loanJourneyService.getUniversityDetailsByCountryName(countryName).subscribe(
      (response) => {
        if (this.sessionService.getItem('selectedCountry') !== countryName) {
          return;
        }
        console.log('University details:', response);
        this.Universities = response;
        this.Universities.push({ Id: -1, UniversityName: 'Other' }); // Add default option
        this.sessionService.setItem('universities', JSON.stringify(this.Universities)); // Store universities data
      },
      (error) => {
        console.error('Error fetching university details', error);
      }
    );
  }

}
