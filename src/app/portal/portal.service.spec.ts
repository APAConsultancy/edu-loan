import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionService } from '../common/services/session.service';
import { PortalService } from './portal.service';

describe('PortalService', () => {
  let service: PortalService;
  let http: HttpTestingController;
  let session: jasmine.SpyObj<SessionService>;

  beforeEach(() => {
    session = jasmine.createSpyObj('SessionService', ['getItem', 'setItem', 'removeItem']);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: SessionService, useValue: session }]
    });
    service = TestBed.inject(PortalService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('uses the appropriate portal session for protected requests', () => {
    session.getItem.and.returnValue('staff-token');
    service.get('staff', '/1/messages').subscribe();
    const req = http.expectOne(request => request.url.endsWith('/portal/leads/1/messages'));
    expect(session.getItem).toHaveBeenCalledWith('portal-staff-token');
    expect(req.request.headers.get('Authorization')).toBe('Bearer staff-token');
    req.flush({ data: [], hasMore: false });
  });

  it('does not send a protected request without a session', () => {
    session.getItem.and.returnValue(null);
    let failed = false;
    service.get('lead', '').subscribe({ error: () => failed = true });
    expect(failed).toBeTrue();
    http.expectNone(() => true);
  });
});
