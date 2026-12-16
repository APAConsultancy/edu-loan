import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, HostListener, Inject, OnDestroy } from '@angular/core';
import { NavigationStart, Router, RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-header',
  imports: [RouterModule, CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnDestroy {
  mobileNavOpen = false;
  resourcesOpen = false;
  private menuTrigger: HTMLElement | null = null;

  constructor(@Inject(DOCUMENT) private document: Document, router: Router) {
    router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationStart) {
        this.closeMobileNav();
      }
    });
  }

  toggleMobileNav() {
    if (this.mobileNavOpen) {
      this.closeMobileNav(true);
      return;
    }
    this.menuTrigger = this.document.activeElement as HTMLElement | null;
    this.resourcesOpen = false;
    this.mobileNavOpen = true;
    this.document.body.classList.add('locked');
  }

  toggleResources() {
    this.resourcesOpen = !this.resourcesOpen;
  }

  closeMobileNav(restoreFocus = false) {
    this.mobileNavOpen = false;
    this.resourcesOpen = false;
    this.document.body.classList.remove('locked');
    if (restoreFocus) {
      this.menuTrigger?.focus();
    }
    this.menuTrigger = null;
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.mobileNavOpen) {
      this.closeMobileNav(true);
    } else {
      this.resourcesOpen = false;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!(event.target as Element | null)?.closest('.resources-menu')) {
      this.resourcesOpen = false;
    }
  }

  ngOnDestroy(): void {
    this.closeMobileNav();
  }
}
