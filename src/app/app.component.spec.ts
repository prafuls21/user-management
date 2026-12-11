import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { AppComponent } from './app.component';
import { AuthService } from './core/services/auth.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), provideNoopAnimations()]
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
    document.body.classList.remove('dark-theme');
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have the dashboard title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.title).toEqual('User Management Dashboard');
  });

  it('should persist dark mode preference', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.componentInstance.toggleDarkMode();
    fixture.detectChanges();
    expect(document.body.classList.contains('dark-theme')).toBeTrue();
    expect(localStorage.getItem('um_dark_mode')).toBe('true');
  });

  it('should close the sidenav when the user logs out', async () => {
    const isAuthenticated = signal(true);
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        {
          provide: AuthService,
          useValue: { isAuthenticated, isAdmin: signal(true), currentUser: signal({ username: 'admin', role: 'admin' }) }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const sidenav = fixture.componentInstance.sidenav();
    await sidenav.open();
    expect(sidenav.opened).toBeTrue();

    isAuthenticated.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(sidenav.opened).toBeFalse();
  });

  it('should hide logout button when not authenticated', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[aria-label="Log out"]')).toBeNull();
  });
});
