import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Lead } from '../../portal/portal.service';

@Component({
  selector: 'app-lead-choice-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  template: `
    <div class="enquiry-header">
      <div class="enquiry-icon" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M9 5h10l4 4v17H9zM19 5v5h4M12 15h8M12 19h8M12 23h5"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div>
        <p class="enquiry-eyebrow">Your loan journey</p>
        <h2 mat-dialog-title class="enquiry-title">You already have an enquiry</h2>
      </div>
    </div>
    <mat-dialog-content class="enquiry-content">
      <p class="enquiry-intro">Track your progress and message our team, or start a new enquiry.</p>
      <dl class="enquiry-details">
        <div>
          <dt>Status</dt>
          <dd>{{ data.Status }}</dd>
        </div>
        <div *ngIf="data.UniversityName">
          <dt>University</dt>
          <dd>{{ data.UniversityName }}</dd>
        </div>
        <div *ngIf="data.Country">
          <dt>Country</dt>
          <dd>{{ data.Country }}</dd>
        </div>
      </dl>
    </mat-dialog-content>
    <mat-dialog-actions class="enquiry-actions">
      <button type="button" class="educate-btn enquiry-primary" (click)="dialogRef.close('track')">
        <span class="educate-btn__curve"></span>View my enquiries
      </button>
      <button type="button" class="educate-btn sec-2" (click)="dialogRef.close('new')">
        <span class="educate-btn__curve"></span>Start a new enquiry
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; max-height: calc(100dvh - 32px); }
    .enquiry-header { display: flex; flex-shrink: 0; align-items: flex-start; gap: 16px; padding: 28px 28px 0; }
    .enquiry-icon { display: grid; place-items: center; flex: 0 0 48px; height: 48px; color: #006b8e; background: #e6f6fb; border-radius: 12px; }
    .enquiry-icon svg { width: 30px; height: 30px; }
    .enquiry-eyebrow { margin: 0 0 3px; color: #006b8e; font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }
    .enquiry-title { margin: 0; padding: 0; color: #202c29; font-size: 24px; line-height: 1.25; }
    .enquiry-content { flex: 1 1 auto; min-height: 0; padding: 18px 28px 0; color: #2a322d; }
    .enquiry-intro { margin: 0 0 18px; color: #34444b; font-size: 16px; line-height: 1.55; }
    .enquiry-details { margin: 0; padding: 4px 16px; border: 1px solid #cce8f1; border-radius: 10px; background: #f2fafc; }
    .enquiry-details div { padding: 10px 0; }
    .enquiry-details div + div { border-top: 1px solid #d5eaf0; }
    .enquiry-details dt { color: #34444b; font-size: 13px; font-weight: 700; }
    .enquiry-details dd { margin: 2px 0 0; color: #202c29; font-size: 16px; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; }
    .enquiry-actions { justify-content: flex-start; gap: 12px; padding: 22px 28px 28px; }
    .enquiry-actions .educate-btn { text-align: center; }
    .enquiry-actions .enquiry-primary { border: 2px solid transparent; background: #00769c; color: #fff; }
    .enquiry-actions .enquiry-primary .educate-btn__curve { opacity: .08; }
    .enquiry-actions .sec-2 { color: #2a322d !important; }
    .enquiry-actions .sec-2:hover { background: #00769c; border-color: #00769c; color: #fff !important; }
    .enquiry-actions .educate-btn:focus-visible { outline: 3px solid #006b8e !important; outline-offset: 3px; }
    @media (max-width: 480px) {
      .enquiry-header { gap: 12px; padding: 24px 20px 0; }
      .enquiry-title { font-size: 21px; }
      .enquiry-content { padding: 16px 20px 0; }
      .enquiry-actions { flex-direction: column; align-items: stretch; padding: 20px; }
      .enquiry-actions .educate-btn { width: 100%; }
    }
  `]
})
export class LeadChoiceDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: Lead,
    public dialogRef: MatDialogRef<LeadChoiceDialogComponent, 'new' | 'track'>
  ) {}
}
