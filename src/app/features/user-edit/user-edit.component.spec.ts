// src/app/features/user-edit/user-edit.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { UserEditComponent } from './user-edit.component';
import { UserService } from '../../core/services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { User } from '../../core/interfaces/user.interface';

describe('UserEditComponent', () => {
  let userService: jasmine.SpyObj<UserService>;
  let router: jasmine.SpyObj<Router>;
  let notifications: jasmine.SpyObj<NotificationService>;

  const mockUser: User = {
    userid: '1', username: 'testuser', email: 'test@example.com', mobile: 1234567890, address: 'Test Address', active: true
  };

  function setup(id: string, urlSegments: string[]): ComponentFixture<UserEditComponent> {
    TestBed.configureTestingModule({
      imports: [UserEditComponent],
      providers: [
        provideNoopAnimations(),
        { provide: UserService, useValue: userService },
        { provide: Router, useValue: router },
        { provide: NotificationService, useValue: notifications },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => id }, url: urlSegments.map(path => ({ path })) } }
        }
      ]
    });
    const fixture = TestBed.createComponent(UserEditComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    userService = jasmine.createSpyObj('UserService', ['getUserById', 'addUser', 'updateUser']);
    router = jasmine.createSpyObj('Router', ['navigate']);
    notifications = jasmine.createSpyObj('NotificationService', ['success', 'error']);
    userService.getUserById.and.returnValue(of(mockUser));
    userService.addUser.and.returnValue(of(mockUser));
    userService.updateUser.and.returnValue(of(mockUser));
  });

  it('should initialize form for existing user', () => {
    const component = setup('1', ['users', '1', 'edit']).componentInstance;
    expect(component.isNewUser).toBeFalse();
    expect(component.userId).toBe('1');
    expect(component.userForm.getRawValue()).toEqual({
      username: mockUser.username,
      email: mockUser.email,
      mobile: mockUser.mobile.toString(),
      address: mockUser.address,
      active: mockUser.active
    });
  });

  it('should initialize empty form for new user', () => {
    const component = setup('new', ['users', 'new', 'edit']).componentInstance;
    expect(component.isNewUser).toBeTrue();
    expect(component.userId).toBeNull();
    expect(userService.getUserById).not.toHaveBeenCalled();
    expect(component.userForm.getRawValue()).toEqual({ username: '', email: '', mobile: '', address: '', active: true });
  });

  it('should validate form', () => {
    const form = setup('1', ['users', '1', 'edit']).componentInstance.userForm;
    expect(form.valid).toBeTrue();

    form.controls.username.setValue('');
    expect(form.controls.username.hasError('required')).toBeTrue();
    expect(form.valid).toBeFalse();

    form.controls.email.setValue('invalid');
    expect(form.controls.email.hasError('email')).toBeTrue();

    form.controls.mobile.setValue('12ab');
    expect(form.controls.mobile.hasError('pattern')).toBeTrue();
  });

  it('should update existing user with a numeric mobile', () => {
    const component = setup('1', ['users', '1', 'edit']).componentInstance;
    component.onSubmit();
    expect(userService.updateUser).toHaveBeenCalledWith(mockUser);
    expect(notifications.success).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/users']);
  });

  it('should add new user with a numeric mobile', () => {
    const component = setup('new', ['users', 'new', 'edit']).componentInstance;
    component.userForm.setValue({
      username: 'newuser', email: 'new@example.com', mobile: '9876543210', address: 'New Address', active: true
    });
    component.onSubmit();
    expect(userService.addUser).toHaveBeenCalledWith({
      username: 'newuser', email: 'new@example.com', mobile: 9876543210, address: 'New Address', active: true
    });
    expect(router.navigate).toHaveBeenCalledWith(['/users']);
  });

  it('should stay on the form when saving fails', () => {
    userService.updateUser.and.returnValue(throwError(() => new Error('Conflict')));
    const component = setup('1', ['users', '1', 'edit']).componentInstance;
    component.onSubmit();
    expect(component.saving).toBeFalse();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should cancel and navigate back', () => {
    const component = setup('1', ['users', '1', 'edit']).componentInstance;
    component.onCancel();
    expect(router.navigate).toHaveBeenCalledWith(['/users']);
  });
});
