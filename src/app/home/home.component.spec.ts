import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([]), { provide: MatDialog, useValue: {} }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('links the mobile application status action to tracking', () => {
    fixture.detectChanges();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('.mobile-status-link');
    expect(link.getAttribute('href')).toBe('/track');
  });

  it('updates the clock and stops its timer on destruction', fakeAsync(() => {
    fixture.detectChanges();
    expect(component.clockValues[3]).toBe('00');
    tick(2000);
    expect(component.clockValues[3]).toBe('02');
    fixture.destroy();
    tick(1000);
    expect(component.clockValues[3]).toBe('02');
  }));
});
