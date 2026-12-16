import { Component, OnInit, ElementRef, ViewChildren, QueryList  } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SessionService } from '../../common/services/session.service';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { TransitionService } from '../../services/transition.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-step3',
  imports: [CommonModule,ReactiveFormsModule, FormsModule, ProgressBarComponent],
  templateUrl: './step3.component.html',
  styleUrl: './step3.component.css'
})
export class Step3Component implements OnInit {
  @ViewChildren('scoreInput') scoreInputs: QueryList<ElementRef> | undefined;
  isTransitioning = false;
  testScores = [
    { name: 'GRE', selected: 'Not Applicable', score: '', touched: false },
    { name: 'GMAT', selected: 'Not Applicable', score: '', touched: false },
    { name: 'Duolingo', selected: 'Not Applicable', score: '', touched: false },
    { name: 'IELTS', selected: 'Not Applicable', score: '', touched: false },
    { name: 'TOEFL', selected: 'Not Applicable', score: '', touched: false },
    { name: 'PTE', selected: 'Not Applicable', score: '', touched: false }
  ];

  constructor(private router: Router,
    private sessionService: SessionService,
    private transitionService: TransitionService
  ) { 
    this.transitionService.isTransitioning$.pipe(takeUntilDestroyed()).subscribe(
      (status) => (this.isTransitioning = status)
    );
  }
  
  ngOnInit(): void {
    const testScoresString = this.sessionService.getItem('testScores');
    this.testScores = testScoresString ? JSON.parse(testScoresString) : this.testScores;
  }

  selectNone() {
    this.testScores.forEach(test => {
      test.selected = 'Not Applicable';
      test.score = '';
      test.touched = false;
    });
    this.nextStep();
  }

  nextStep() {
    if (!this.isFormValid()) {
      this.markAllAsTouched();
      return;
    }
    this.sessionService.setItem('testScores', JSON.stringify(this.testScores));
    this.transitionService.startTransition(() => {
      this.router.navigate(['/step4']);
    });
  }

  isFormValid(): boolean {
    return this.testScores.every(test => {
      if (test.selected === 'Taken') {
        return this.isValidScore(test.score);
      }
      return true;
    });
  }

  isValidScore(score: string): boolean {
    const DECIMAL_REGEX = /^\d{1,3}(\.\d{1,2})?$/;
    return DECIMAL_REGEX.test(score);
  }

  markAllAsTouched() {
    this.testScores.forEach(test => {
      if (test.selected === 'Taken' && !this.isValidScore(test.score)) {
        test.touched = true;
      } else {
        test.touched = false;
      }
    });
    const invalidIndex = this.testScores.filter(test => test.selected === 'Taken')
      .findIndex(test => !this.isValidScore(test.score));
    const scoreInput = this.scoreInputs?.get(invalidIndex);
    if (scoreInput) {
      scoreInput.nativeElement.focus();
      scoreInput.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  previousStep() {
    this.router.navigate(['/step2']);
  }
}
