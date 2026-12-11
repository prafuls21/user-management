// src/app/core/services/user.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { User } from '../interfaces/user.interface';

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;

  const user: User = {
    userid: '1', username: 'testuser', email: 'test@example.com', mobile: 1234567890, address: 'Addr', active: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should GET users', () => {
    service.getUsers().subscribe(users => expect(users).toEqual([user]));
    const req = http.expectOne('/api/users');
    expect(req.request.method).toBe('GET');
    req.flush([user]);
  });

  it('should GET a user by id', () => {
    service.getUserById('1').subscribe(result => expect(result).toEqual(user));
    http.expectOne('/api/users/1').flush(user);
  });

  it('should POST a new user', () => {
    const { userid, ...body } = user;
    service.addUser(body).subscribe(result => expect(result).toEqual(user));
    const req = http.expectOne('/api/users');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush(user);
  });

  it('should PUT an updated user', () => {
    service.updateUser(user).subscribe();
    const req = http.expectOne('/api/users/1');
    expect(req.request.method).toBe('PUT');
    req.flush(user);
  });

  it('should DELETE a user', () => {
    service.deleteUser('1').subscribe(result => expect(result).toBeTrue());
    const req = http.expectOne('/api/users/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
