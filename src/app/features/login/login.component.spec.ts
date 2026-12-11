import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let auth: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  function setup(queryParams: Record<string, string> = {}) {
    auth = jasmine.createSpyObj('AuthService', ['login']);
    router = jasmine.createSpyObj('Router', ['navigateByUrl']);
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideNoopAnimations(),
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['success', 'error']) },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } } }
      ]
    });
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should require username and password', () => {
    setup();
    expect(component.loginForm.valid).toBeFalse();
    component.onSubmit();
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('should log in and navigate to the dashboard', () => {
    setup();
    auth.login.and.returnValue(of({ token: 't', user: { username: 'admin', role: 'admin' } }));
    component.loginForm.setValue({ username: 'admin', password: 'admin123' });
    component.onSubmit();
    expect(auth.login).toHaveBeenCalledWith('admin', 'admin123');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });

  it('should navigate to returnUrl after login', () => {
    setup({ returnUrl: '/users/1' });
    auth.login.and.returnValue(of({ token: 't', user: { username: 'admin', role: 'admin' } }));
    component.loginForm.setValue({ username: 'admin', password: 'admin123' });
    component.onSubmit();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/users/1');
  });

  it('should stay on the page when login fails', () => {
    setup();
    auth.login.and.returnValue(throwError(() => new Error('401')));
    component.loginForm.setValue({ username: 'admin', password: 'bad' });
    component.onSubmit();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(component.submitting()).toBeFalse();
  });
});
