export type Role = 'admin' | 'viewer';

export interface AuthUser {
  username: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
