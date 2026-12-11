import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/interfaces/user.interface';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;

  const mockUsers: User[] = [
    { userid: '1', username: 'Alice', email: 'alice@mail.com', mobile: 1234567890, address: 'Addr1', active: true },
    { userid: '2', username: 'Bob', email: 'bob@mail.com', mobile: 2345678901, address: 'Addr2', active: false },
    { userid: '3', username: 'Carol', email: 'carol@mail.com', mobile: 3456789012, address: 'Addr3', active: true }
  ];

  beforeEach(async () => {
    userServiceSpy = jasmine.createSpyObj('UserService', ['getUsers']);
    userServiceSpy.getUsers.and.returnValue(of(mockUsers));

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [{ provide: UserService, useValue: userServiceSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  it('should create the dashboard component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should fetch users only once', () => {
    expect(userServiceSpy.getUsers).toHaveBeenCalledTimes(1);
  });

  it('should render total, active and inactive counts', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.stat-total')?.textContent?.trim()).toBe('3');
    expect(el.querySelector('.stat-active')?.textContent?.trim()).toBe('2');
    expect(el.querySelector('.stat-inactive')?.textContent?.trim()).toBe('1');
  });
});
