// src/app/features/user-list/user-list.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { UserListComponent } from './user-list.component';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ConfirmDialogService } from '../../core/dialogs/confirm-dialog/confirm-dialog.service';
import { User } from '../../core/interfaces/user.interface';

describe('UserListComponent', () => {
  let component: UserListComponent;
  let fixture: ComponentFixture<UserListComponent>;
  let userService: jasmine.SpyObj<UserService>;
  let router: jasmine.SpyObj<Router>;
  let confirmDialog: jasmine.SpyObj<ConfirmDialogService>;
  let notifications: jasmine.SpyObj<NotificationService>;
  const isAdmin = signal(true);

  const mockUsers: User[] = [
    { userid: '1', username: 'user1', email: 'user1@test.com', mobile: 9000000000, address: 'addr1', active: true },
    { userid: '2', username: 'user2', email: 'user2@test.com', mobile: 100000000000, address: 'addr2', active: false }
  ];

  beforeEach(async () => {
    userService = jasmine.createSpyObj('UserService', ['getUsers', 'deleteUser']);
    router = jasmine.createSpyObj('Router', ['navigate']);
    confirmDialog = jasmine.createSpyObj('ConfirmDialogService', ['confirm']);
    notifications = jasmine.createSpyObj('NotificationService', ['success', 'error']);
    userService.getUsers.and.returnValue(of(mockUsers));

    await TestBed.configureTestingModule({
      imports: [UserListComponent],
      providers: [
        provideNoopAnimations(),
        { provide: UserService, useValue: userService },
        { provide: Router, useValue: router },
        { provide: ConfirmDialogService, useValue: confirmDialog },
        { provide: NotificationService, useValue: notifications },
        { provide: AuthService, useValue: { isAdmin } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UserListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => isAdmin.set(true));

  it('should load users on init', () => {
    expect(userService.getUsers).toHaveBeenCalled();
    expect(component.dataSource).toEqual(mockUsers);
  });

  it('should filter active users', () => {
    component.showActiveOnly = true;
    component.applyFilters();
    expect(component.filteredData.length).toBe(1);
    expect(component.filteredData[0].active).toBeTrue();
  });

  it('should search users', () => {
    component.searchTerm = 'user1';
    component.applyFilters();
    expect(component.filteredData.map(u => u.username)).toEqual(['user1']);
  });

  it('should sort numerically by mobile', () => {
    component.onSortChange({ active: 'mobile', direction: 'desc' });
    expect(component.filteredData.map(u => u.userid)).toEqual(['2', '1']);
  });

  it('should restore original order when sort is cleared', () => {
    component.onSortChange({ active: 'username', direction: 'desc' });
    expect(component.filteredData[0].username).toBe('user2');
    component.onSortChange({ active: 'username', direction: '' });
    expect(component.filteredData.map(u => u.userid)).toEqual(['1', '2']);
  });

  it('should navigate to user detail on view', () => {
    component.viewUser('1');
    expect(router.navigate).toHaveBeenCalledWith(['/users', '1']);
  });

  it('should delete user after confirmation', () => {
    confirmDialog.confirm.and.returnValue(of(true));
    userService.deleteUser.and.returnValue(of(true));
    component.deleteUser(mockUsers[0]);
    expect(userService.deleteUser).toHaveBeenCalledWith('1');
    expect(notifications.success).toHaveBeenCalled();
    expect(userService.getUsers).toHaveBeenCalledTimes(2);
  });

  it('should not delete user when confirmation is cancelled', () => {
    confirmDialog.confirm.and.returnValue(of(false));
    component.deleteUser(mockUsers[0]);
    expect(userService.deleteUser).not.toHaveBeenCalled();
  });

  it('should hide add, edit and delete actions for non-admins', () => {
    isAdmin.set(false);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).not.toContain('Add User');
    const icons = Array.from(el.querySelectorAll('mat-icon')).map(i => i.textContent?.trim());
    expect(icons).toContain('visibility');
    expect(icons).not.toContain('edit');
    expect(icons).not.toContain('delete');
  });
});
