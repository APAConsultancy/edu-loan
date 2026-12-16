import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens the mobile menu and restores scrolling on Escape', () => {
    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector('header .menu-toggle');
    toggle.click();
    fixture.detectChanges();
    expect(component.mobileNavOpen).toBeTrue();
    expect(document.body.classList.contains('locked')).toBeTrue();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(component.mobileNavOpen).toBeFalse();
    expect(document.body.classList.contains('locked')).toBeFalse();
  });

  it('toggles resources and closes them on outside click', () => {
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('header .resources-trigger');
    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    document.body.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});
