import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    localStorage.clear();
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: Router, useValue: router }]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('should start unauthenticated', () => {
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.isAdmin()).toBeFalse();
  });

  it('should store token and user on login', () => {
    service.login('admin', 'admin123').subscribe();
    http.expectOne('/api/auth/login').flush({ token: 'abc', user: { username: 'admin', role: 'admin' } });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.isAdmin()).toBeTrue();
    expect(service.token).toBe('abc');
  });

  it('should treat viewer as non-admin', () => {
    service.login('viewer', 'viewer123').subscribe();
    http.expectOne('/api/auth/login').flush({ token: 'abc', user: { username: 'viewer', role: 'viewer' } });
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.isAdmin()).toBeFalse();
  });

  it('should clear state and redirect on logout', () => {
    service.login('admin', 'admin123').subscribe();
    http.expectOne('/api/auth/login').flush({ token: 'abc', user: { username: 'admin', role: 'admin' } });

    service.logout();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.token).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
