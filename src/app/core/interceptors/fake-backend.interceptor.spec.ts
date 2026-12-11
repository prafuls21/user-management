import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { fakeBackendInterceptor, USERS_STORAGE_KEY } from './fake-backend.interceptor';
import { User } from '../interfaces/user.interface';
import { LoginResponse } from '../interfaces/auth.interface';

describe('fakeBackendInterceptor', () => {
  let http: HttpClient;

  const auth = (role: 'admin' | 'viewer') => ({ headers: { Authorization: `Bearer fake-token.${role}.1` } });
  const newUser = { username: 'alice', email: 'alice@example.com', mobile: 1234567890, address: 'Addr', active: true };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([fakeBackendInterceptor]))] });
    http = TestBed.inject(HttpClient);
  });

  afterEach(() => localStorage.clear());

  it('should log in with valid credentials', fakeAsync(() => {
    let response: LoginResponse | undefined;
    http.post<LoginResponse>('/api/auth/login', { username: 'admin', password: 'admin123' }).subscribe(r => response = r);
    tick(300);
    expect(response?.user).toEqual({ username: 'admin', role: 'admin' });
    expect(response?.token).toContain('fake-token.admin');
  }));

  it('should reject invalid credentials', fakeAsync(() => {
    let error: HttpErrorResponse | undefined;
    http.post('/api/auth/login', { username: 'admin', password: 'wrong' }).subscribe({ error: e => error = e });
    tick(300);
    expect(error?.status).toBe(401);
  }));

  it('should reject unauthenticated requests', fakeAsync(() => {
    let error: HttpErrorResponse | undefined;
    http.get('/api/users').subscribe({ error: e => error = e });
    tick(300);
    expect(error?.status).toBe(401);
  }));

  it('should seed and persist users in localStorage', fakeAsync(() => {
    let users: User[] = [];
    http.get<User[]>('/api/users', auth('viewer')).subscribe(u => users = u);
    tick(300);
    expect(users.length).toBe(3);
    expect(JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)!).length).toBe(3);
  }));

  it('should create, update and delete users as admin', fakeAsync(() => {
    let created: User | undefined;
    http.post<User>('/api/users', newUser, auth('admin')).subscribe(u => created = u);
    tick(300);
    expect(created?.userid).toBeTruthy();

    http.put<User>(`/api/users/${created!.userid}`, { ...created!, active: false }, auth('admin')).subscribe();
    tick(300);
    let fetched: User | undefined;
    http.get<User>(`/api/users/${created!.userid}`, auth('admin')).subscribe(u => fetched = u);
    tick(300);
    expect(fetched?.active).toBeFalse();

    http.delete(`/api/users/${created!.userid}`, auth('admin')).subscribe();
    tick(300);
    let error: HttpErrorResponse | undefined;
    http.get(`/api/users/${created!.userid}`, auth('admin')).subscribe({ error: e => error = e });
    tick(300);
    expect(error?.status).toBe(404);
  }));

  it('should forbid viewers from modifying users', fakeAsync(() => {
    let error: HttpErrorResponse | undefined;
    http.delete('/api/users/1', auth('viewer')).subscribe({ error: e => error = e });
    tick(300);
    expect(error?.status).toBe(403);
  }));

  it('should reject duplicate usernames and emails', fakeAsync(() => {
    let error: HttpErrorResponse | undefined;
    http.post('/api/users', { ...newUser, username: 'JOHN_DOE' }, auth('admin')).subscribe({ error: e => error = e });
    tick(300);
    expect(error?.status).toBe(409);
    expect(error?.error.message).toBe('Username is already taken');

    http.post('/api/users', { ...newUser, email: 'jane@example.com' }, auth('admin')).subscribe({ error: e => error = e });
    tick(300);
    expect(error?.error.message).toBe('Email is already in use');
  }));
});
