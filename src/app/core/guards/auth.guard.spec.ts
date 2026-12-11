import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { adminGuard, authGuard, guestGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

describe('auth guards', () => {
  const isAuthenticated = signal(false);
  const isAdmin = signal(false);
  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/users' } as RouterStateSnapshot;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { isAuthenticated, isAdmin } },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['error']) }
      ]
    });
  });

  const run = (guard: typeof authGuard) => TestBed.runInInjectionContext(() => guard(route, state));
  const serialize = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  it('authGuard redirects to login with returnUrl when logged out', () => {
    isAuthenticated.set(false);
    expect(serialize(run(authGuard))).toBe('/login?returnUrl=%2Fusers');
  });

  it('authGuard allows authenticated users', () => {
    isAuthenticated.set(true);
    expect(run(authGuard)).toBeTrue();
  });

  it('adminGuard blocks non-admins', () => {
    isAdmin.set(false);
    expect(serialize(run(adminGuard))).toBe('/users');
    expect(TestBed.inject(NotificationService).error).toHaveBeenCalled();
  });

  it('adminGuard allows admins', () => {
    isAdmin.set(true);
    expect(run(adminGuard)).toBeTrue();
  });

  it('guestGuard sends logged-in users to the dashboard', () => {
    isAuthenticated.set(true);
    expect(serialize(run(guestGuard))).toBe('/dashboard');
  });
});
