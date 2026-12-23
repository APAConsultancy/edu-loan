import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { 
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  setItem(key: string, value: string): void {
    if (this.isBrowser && typeof Storage !== 'undefined') {
      try {
        sessionStorage.setItem(key, value);
      } catch (error) {
        console.error('Error setting session storage item:', error);
      }
    }
  }

  getItem(key: string): string | null {
    if (this.isBrowser && typeof Storage !== 'undefined') {
      try {
        const value = sessionStorage.getItem(key);
        return value ? value : null;
      } catch (error) {
        console.error('Error getting session storage item:', error);
        return null;
      }
    }
    return null;
  }

  removeItem(key: string): void {
    if (this.isBrowser && typeof Storage !== 'undefined') {
      try {
        sessionStorage.removeItem(key);
      } catch (error) {
        console.error('Error removing session storage item:', error);
      }
    }
  }

  clearJourneyAnswers(): void {
    for (const key of [
      'selectedCountry', 'universities', 'selectedUniversity', 'selectedAdmissionStatus',
      'testScores', 'programDetails', 'questionnaireDetails', 'contactDetails', 'applicationSubmitted'
    ]) {
      this.removeItem(key);
    }
  }

  removeAll(): void {
    if (this.isBrowser && typeof Storage !== 'undefined') {
      try {
        sessionStorage.clear();
      } catch (error) {
        console.error('Error clearing session storage:', error);
      }
    }
  }
}
