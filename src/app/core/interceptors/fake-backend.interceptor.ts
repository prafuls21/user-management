import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, delay, dematerialize, materialize, of, throwError } from 'rxjs';
import { API_URL } from '../config/api.config';
import { AuthUser, LoginResponse } from '../interfaces/auth.interface';
import { User } from '../interfaces/user.interface';

export const USERS_STORAGE_KEY = 'um_users';
const LATENCY_MS = 300;

const DEMO_ACCOUNTS: (AuthUser & { password: string })[] = [
  { username: 'admin', password: 'admin123', role: 'admin' },
  { username: 'viewer', password: 'viewer123', role: 'viewer' }
];

const SEED_USERS: User[] = [
  { userid: '1', username: 'john_doe', email: 'john@example.com', mobile: 1234567890, address: '123 Main St, New York', active: true },
  { userid: '2', username: 'jane_smith', email: 'jane@example.com', mobile: 9876543210, address: '456 Oak Ave, Los Angeles', active: true },
  { userid: '3', username: 'bob_johnson', email: 'bob@example.com', mobile: 5551234567, address: '789 Pine Rd, Chicago', active: false }
];

/**
 * Simulates a REST API backed by localStorage. Remove it from app.config.ts
 * and point API_URL at a real server to use a real backend.
 */
export const fakeBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_URL)) return next(req);

  const path = req.url.slice(API_URL.length);
  const userIdMatch = path.match(/^\/users\/([^/]+)$/);

  if (path === '/auth/login' && req.method === 'POST') return login(req);

  if (path === '/users' || userIdMatch) {
    if (!isAuthorized(req)) return error(401, 'Session expired, please log in again');
    if (req.method !== 'GET' && tokenRole(req) !== 'admin') {
      return error(403, 'You do not have permission to perform this action');
    }
  }

  if (path === '/users' && req.method === 'GET') return ok(readUsers());
  if (path === '/users' && req.method === 'POST') return createUser(req.body as Omit<User, 'userid'>);
  if (userIdMatch && req.method === 'GET') return getUser(userIdMatch[1]);
  if (userIdMatch && req.method === 'PUT') return updateUser(userIdMatch[1], req.body as User);
  if (userIdMatch && req.method === 'DELETE') return deleteUser(userIdMatch[1]);

  return error(404, `No route for ${req.method} ${req.url}`);
};

function login(req: HttpRequest<unknown>) {
  const { username, password } = req.body as { username: string; password: string };
  const account = DEMO_ACCOUNTS.find(a => a.username === username && a.password === password);
  if (!account) return error(401, 'Invalid username or password');
  const response: LoginResponse = {
    token: `fake-token.${account.role}.${Date.now()}`,
    user: { username: account.username, role: account.role }
  };
  return ok(response);
}

function getUser(id: string) {
  const user = readUsers().find(u => u.userid === id);
  return user ? ok(user) : error(404, 'User not found');
}

function createUser(body: Omit<User, 'userid'>) {
  const users = readUsers();
  const conflict = findConflict(users, body);
  if (conflict) return error(409, conflict);
  const user: User = { ...body, userid: crypto.randomUUID() };
  writeUsers([...users, user]);
  return ok(user, 201);
}

function updateUser(id: string, body: User) {
  const users = readUsers();
  if (!users.some(u => u.userid === id)) return error(404, 'User not found');
  const conflict = findConflict(users, body, id);
  if (conflict) return error(409, conflict);
  const user: User = { ...body, userid: id };
  writeUsers(users.map(u => (u.userid === id ? user : u)));
  return ok(user);
}

function deleteUser(id: string) {
  const users = readUsers();
  if (!users.some(u => u.userid === id)) return error(404, 'User not found');
  writeUsers(users.filter(u => u.userid !== id));
  return ok(null, 204);
}

function findConflict(users: User[], candidate: Pick<User, 'username' | 'email'>, ignoreId?: string) {
  const others = users.filter(u => u.userid !== ignoreId);
  if (others.some(u => u.username.toLowerCase() === candidate.username.toLowerCase())) {
    return 'Username is already taken';
  }
  if (others.some(u => u.email.toLowerCase() === candidate.email.toLowerCase())) {
    return 'Email is already in use';
  }
  return null;
}

function isAuthorized(req: HttpRequest<unknown>) {
  return tokenRole(req) !== null;
}

function tokenRole(req: HttpRequest<unknown>): string | null {
  const header = req.headers.get('Authorization');
  const match = header?.match(/^Bearer fake-token\.(admin|viewer)\./);
  return match ? match[1] : null;
}

function readUsers(): User[] {
  const raw = localStorage.getItem(USERS_STORAGE_KEY);
  if (!raw) {
    writeUsers(SEED_USERS);
    return [...SEED_USERS];
  }
  try {
    return JSON.parse(raw) as User[];
  } catch {
    writeUsers(SEED_USERS);
    return [...SEED_USERS];
  }
}

function writeUsers(users: User[]) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function ok<T>(body: T, status = 200): Observable<HttpResponse<T>> {
  return of(new HttpResponse({ status, body })).pipe(delay(LATENCY_MS));
}

function error(status: number, message: string): Observable<never> {
  return throwError(() => new HttpErrorResponse({ status, error: { message } })).pipe(
    materialize(),
    delay(LATENCY_MS),
    dematerialize()
  );
}
