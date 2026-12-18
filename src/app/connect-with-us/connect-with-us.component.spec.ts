import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ConnectWithUsComponent } from './connect-with-us.component';
import { LoanJourneyService } from '../loan-journey/loan-journey.service';

describe('ConnectWithUsComponent', () => {
  let component: ConnectWithUsComponent;
  let fixture: ComponentFixture<ConnectWithUsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConnectWithUsComponent],
      providers: [{
        provide: LoanJourneyService,
        useValue: { submitConnectEnquiry: () => of({ success: true }) }
      }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConnectWithUsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
