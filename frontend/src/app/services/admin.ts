import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Role, UserResponse, UserStatus } from '../models/auth';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly usersUrl = `${environment.apiUrl}/api/admin/users`;

  constructor(private readonly http: HttpClient) {}

  getUsers(status?: UserStatus | 'ALL'): Observable<UserResponse[]> {
    const params = status && status !== 'ALL'
      ? new HttpParams().set('status', status)
      : undefined;
    return this.http.get<UserResponse[]>(this.usersUrl, { params });
  }

  approveUser(id: number): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.usersUrl}/${id}/approve`, null);
  }

  rejectUser(id: number): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.usersUrl}/${id}/reject`, null);
  }

  updateUserRole(id: number, role: Role): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.usersUrl}/${id}/role`, { role });
  }
}
