import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Lead } from '../../portal/portal.service';

@Component({
  selector: 'app-lead-choice-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  template: `
    <button type="button" class="enquiry-close" aria-label="Close existing enquiry dialog" (click)="dialogRef.close()">
      <span aria-hidden="true">&times;</span>
    </button>
    <mat-dialog-content class="enquiry-content">
      <div class="enquiry-main">
        <div class="enquiry-heading">
          <span class="enquiry-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M9 5h10l4 4v17H9zM19 5v5h4M12 15h8M12 19h8M12 23h5"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <span class="enquiry-eyebrow">Your loan journey</span>
        </div>

        <div class="enquiry-summary">
          <span class="enquiry-check" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M6.5 12.5l3.5 3.5 7.5-8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <div>
            <h2 mat-dialog-title class="enquiry-title">You already have an enquiry</h2>
            <p class="enquiry-intro">Track your progress and message our team, or start a new enquiry.</p>
          </div>
        </div>

        <dl class="enquiry-details">
          <div>
            <span class="detail-icon status-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
            <dt>Status</dt>
            <dd>{{ data.Status }}</dd>
          </div>
          <div *ngIf="data.UniversityName">
            <span class="detail-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M3 9l9-5 9 5-9 5-9-5zM6 11v5c2.5 2 9.5 2 12 0v-5M21 9v7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
            <dt>University</dt>
            <dd>{{ data.UniversityName }}</dd>
          </div>
          <div *ngIf="data.Country">
            <span class="detail-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3c2.5 2.5 3.7 5.5 3.7 9S14.5 18.5 12 21c-2.5-2.5-3.7-5.5-3.7-9S9.5 5.5 12 3z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            </span>
            <dt>Country</dt>
            <dd>{{ data.Country }}</dd>
          </div>
        </dl>
      </div>
      <div class="enquiry-illustration" aria-hidden="true">
        <img src="assets/media/backgrounds/boy1.png" alt="">
      </div>
    </mat-dialog-content>
    <mat-dialog-actions class="enquiry-actions">
      <button type="button" class="enquiry-primary" (click)="dialogRef.close('track')">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 5h14v14H5zM8 9h8M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>View my enquiries</span>
        <span class="action-arrow" aria-hidden="true">&rsaquo;</span>
      </button>
      <button type="button" class="enquiry-secondary" (click)="dialogRef.close('new')">
        <span aria-hidden="true">+</span>
        <span>Start a new enquiry</span>
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    :host { position: relative; display: flex; flex-direction: column; max-height: calc(100dvh - 32px); overflow: hidden; border-radius: 18px; background: #fff; color: #26343a; }
    .enquiry-close { position: absolute; z-index: 3; right: 18px; top: 14px; width: 36px; height: 36px; border: 0; background: transparent; color: #7a9aaa; font-size: 28px; line-height: 1; cursor: pointer; }
    .enquiry-close:hover, .enquiry-close:focus-visible { color: #006b8e; }
    .enquiry-close:focus-visible { outline: 3px solid rgba(10,166,215,.32); outline-offset: 2px; border-radius: 8px; }
    .enquiry-content { display: grid; grid-template-columns: minmax(0, 1fr) 220px; align-items: end; min-height: 0; margin: 0; padding: 20px 20px 0 30px; overflow-y: auto; overscroll-behavior: contain; }
    .enquiry-main { min-width: 0; padding-bottom: 14px; }
    .enquiry-heading { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; padding-right: 44px; }
    .enquiry-icon { display: grid; place-items: center; flex: 0 0 42px; height: 42px; border-radius: 11px; background: #dff2ff; color: #397fc2; }
    .enquiry-icon svg { width: 23px; height: 23px; }
    .enquiry-eyebrow { color: #006b8e; font-size: 14px; font-weight: 750; }
    .enquiry-summary { display: grid; grid-template-columns: 46px minmax(0, 1fr); align-items: start; gap: 10px; }
    .enquiry-check { display: grid; place-items: center; width: 46px; height: 46px; margin-top: 2px; border-radius: 50%; background: #39c47a; color: #fff; }
    .enquiry-check svg { width: 28px; height: 28px; }
    .enquiry-title { margin: 0; padding: 0; color: #26343a; font-size: 21px; font-weight: 750; line-height: 1.22; }
    .enquiry-intro { max-width: 430px; margin: 7px 0 14px; color: #607278; font-size: 14px; line-height: 1.45; }
    .enquiry-details { width: 100%; margin: 0; padding: 3px 12px; border: 0; border-radius: 12px; background: #eef6f8; }
    .enquiry-details div { display: grid; grid-template-columns: 28px 86px minmax(0, 1fr); align-items: center; min-height: 44px; padding: 4px 0; }
    .enquiry-details div + div { border-top: 1px solid #dcecf1; }
    .detail-icon { display: grid; place-items: center; width: 22px; height: 22px; color: #3f8fd0; }
    .detail-icon svg { width: 21px; height: 21px; }
    .status-icon { color: #56a5df; }
    .enquiry-details dt { color: #607278; font-size: 13px; font-weight: 700; }
    .enquiry-details dd { margin: 0; color: #26343a; font-size: 14px; font-weight: 750; line-height: 1.35; overflow-wrap: anywhere; }
    .enquiry-illustration { height: 225px; align-self: end; overflow: hidden; }
    .enquiry-illustration img { width: 220px; max-width: none; height: 225px; object-fit: contain; object-position: bottom center; }
    .enquiry-actions { position: relative; z-index: 1; flex: 0 0 auto; gap: 10px; margin: 0; padding: 14px 30px 22px; border: 0; background: #fff; }
    .enquiry-actions button { min-height: 48px; border-radius: 8px; font-weight: 750; cursor: pointer; }
    .enquiry-primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 215px; border: 0; background: #397fc2; color: #fff; }
    .enquiry-primary svg { width: 20px; height: 20px; }
    .action-arrow { margin-left: 6px; font-size: 24px; line-height: 0; }
    .enquiry-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-width: 210px; border: 1.5px solid #397fc2; background: #fff; color: #397fc2; }
    .enquiry-secondary > span:first-child { font-size: 20px; line-height: 1; }
    .enquiry-actions button:focus-visible { outline: 3px solid rgba(10,166,215,.38); outline-offset: 3px; }
    @media (max-width: 680px) {
      :host { max-height: calc(100dvh - 12px); border-radius: 20px 20px 0 0; padding-top: 10px; }
      :host::before { content: ''; position: absolute; top: 8px; left: 50%; width: 44px; height: 4px; transform: translateX(-50%); border-radius: 999px; background: #c7d9e1; }
      .enquiry-close { right: 10px; top: 12px; }
      .enquiry-content { grid-template-columns: minmax(0, 1fr); padding: 16px 18px 0; }
      .enquiry-main { padding-bottom: 12px; }
      .enquiry-heading { margin-bottom: 10px; }
      .enquiry-summary { grid-template-columns: 42px minmax(0,1fr); }
      .enquiry-check { width: 42px; height: 42px; }
      .enquiry-title { padding-right: 20px; font-size: 19px; }
      .enquiry-intro { font-size: 13px; }
      .enquiry-details div { grid-template-columns: 26px 74px minmax(0,1fr); }
      .enquiry-illustration { display: none; }
      .enquiry-actions { display: grid; grid-template-columns: 1fr; gap: 8px; padding: 12px 18px calc(18px + env(safe-area-inset-bottom)); }
      .enquiry-actions button { width: 100%; min-width: 0; }
    }
  `]
})
export class LeadChoiceDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: Lead,
    public dialogRef: MatDialogRef<LeadChoiceDialogComponent, 'new' | 'track'>
  ) {}
}
