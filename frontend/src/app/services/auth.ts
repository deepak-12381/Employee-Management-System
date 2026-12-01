import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  AuthResponse,
  AuthUser,
  LoginRequest,
  RegisterRequest,
  Role,
  UserResponse,
  UserStatus
} from '../models/auth';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly authUrl = `${environment.apiUrl}/api/auth`;
  private readonly tokenKey = 'ems_token';
  private readonly userKey = 'ems_user';

  constructor(private readonly http: HttpClient) {}

  register(request: RegisterRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.authUrl}/register`, request);
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authUrl}/login`, request).pipe(
      tap(response => {
        localStorage.setItem(this.tokenKey, response.token);
        this.storeUser({
          id: response.id,
          fullName: response.fullName,
          email: response.email,
          role: response.role,
          status: response.status
        });
      })
    );
  }

  me(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.authUrl}/me`).pipe(
      tap(user => {
        this.storeUser({
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          status: user.status
        });
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  isLoggedIn(): boolean {
    const token = localStorage.getItem(this.tokenKey);
    if (!token) {
      return false;
    }

    const expiry = this.getTokenExpiry(token);
    return expiry !== null && expiry > Math.floor(Date.now() / 1000);
  }

  getRole(): Role | null {
    return this.getUser()?.role ?? null;
  }

  getUser(): AuthUser | null {
    const storedUser = localStorage.getItem(this.userKey);
    if (!storedUser) {
      return null;
    }

    try {
      const user: unknown = JSON.parse(storedUser);
      return this.isAuthUser(user) ? user : null;
    } catch {
      return null;
    }
  }

  private storeUser(user: AuthUser): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  private getTokenExpiry(token: string): number | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) {
        return null;
      }

      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const paddedBase64 = base64.padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        '='
      );
      const decoded: unknown = JSON.parse(atob(paddedBase64));

      if (
        typeof decoded === 'object' &&
        decoded !== null &&
        'exp' in decoded &&
        typeof decoded.exp === 'number' &&
        Number.isFinite(decoded.exp)
      ) {
        return decoded.exp;
      }

      return null;
    } catch {
      return null;
    }
  }

  private isAuthUser(user: unknown): user is AuthUser {
    if (typeof user !== 'object' || user === null) {
      return false;
    }

    const candidate = user as Record<string, unknown>;
    return (
      typeof candidate['id'] === 'number' &&
      typeof candidate['fullName'] === 'string' &&
      typeof candidate['email'] === 'string' &&
      this.isRole(candidate['role']) &&
      this.isUserStatus(candidate['status'])
    );
  }

  private isRole(value: unknown): value is Role {
    return value === 'ADMIN' || value === 'MANAGER' || value === 'EMPLOYEE';
  }

  private isUserStatus(value: unknown): value is UserStatus {
    return value === 'PENDING' || value === 'ACTIVE' || value === 'REJECTED';
  }
}
