// src/app/features/user-detail/user-detail.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { UserDetailComponent } from './user-detail.component';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/interfaces/user.interface';

describe('UserDetailComponent', () => {
  let component: UserDetailComponent;
  let fixture: ComponentFixture<UserDetailComponent>;
  let userService: jasmine.SpyObj<UserService>;
  let router: jasmine.SpyObj<Router>;
  const isAdmin = signal(true);

  const mockUser: User = {
    userid: '1', username: 'testuser', email: 'test@example.com', mobile: 1234567890, address: 'Test Address', active: true
  };

  beforeEach(async () => {
    userService = jasmine.createSpyObj('UserService', ['getUserById']);
    router = jasmine.createSpyObj('Router', ['navigate']);
    userService.getUserById.and.returnValue(of(mockUser));

    await TestBed.configureTestingModule({
      imports: [UserDetailComponent],
      providers: [
        provideNoopAnimations(),
        { provide: UserService, useValue: userService },
        { provide: Router, useValue: router },
        { provide: AuthService, useValue: { isAdmin } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UserDetailComponent);
    component = fixture.componentInstance;
  });

  it('should load user on init', () => {
    fixture.detectChanges();
    expect(userService.getUserById).toHaveBeenCalledWith('1');
    expect(component.user).toEqual(mockUser);
  });

  it('should navigate to list when loading fails', () => {
    userService.getUserById.and.returnValue(throwError(() => new Error('Not found')));
    fixture.detectChanges();
    expect(router.navigate).toHaveBeenCalledWith(['/users']);
  });

  it('should navigate back', () => {
    component.goBack();
    expect(router.navigate).toHaveBeenCalledWith(['/users']);
  });

  it('should navigate to edit', () => {
    component.user = mockUser;
    component.editUser();
    expect(router.navigate).toHaveBeenCalledWith(['/users', '1', 'edit']);
  });

  it('should hide edit button for non-admins', () => {
    isAdmin.set(false);
    fixture.detectChanges();
    const buttons = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));
    expect(buttons.some(b => b.textContent?.includes('Edit'))).toBeFalse();
    isAdmin.set(true);
  });
});
