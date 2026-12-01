export type Role = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';

export type UserStatus = 'PENDING' | 'ACTIVE' | 'REJECTED';

export interface AuthResponse {
  token: string;
  id: number;
  fullName: string;
  email: string;
  role: Role;
  status: UserStatus;
}

export type AuthUser = Omit<AuthResponse, 'token'>;

export interface UserResponse extends AuthUser {
  department: string;
  employeeId: number | null;
  createdAt: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  department: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
