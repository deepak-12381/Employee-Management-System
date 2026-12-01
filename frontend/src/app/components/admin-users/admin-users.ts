import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Role, UserResponse, UserStatus } from '../../models/auth';
import { AdminService } from '../../services/admin';
import { AuthService } from '../../services/auth';

type ApprovalAction = 'approve' | 'reject';
type StatusFilter = UserStatus | 'ALL';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css'
})
export class AdminUsersComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly authService = inject(AuthService);
  private readonly currentAdminId = this.authService.getUser()?.id ?? null;

  readonly statusOptions: readonly StatusFilter[] = [
    'PENDING',
    'ACTIVE',
    'REJECTED',
    'ALL'
  ];
  statusFilter: StatusFilter = 'PENDING';
  users: UserResponse[] = [];
  isLoading = true;
  processingUserId: number | null = null;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.adminService.getUsers(this.statusFilter).subscribe({
      next: users => {
        this.users = users;
        this.isLoading = false;
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to load users.'
        );
        this.isLoading = false;
      }
    });
  }

  isOwnAccount(user: UserResponse): boolean {
    return user.id === this.currentAdminId;
  }

  reviewUser(user: UserResponse, action: ApprovalAction): void {
    if (
      this.processingUserId !== null ||
      user.status !== 'PENDING' ||
      this.isOwnAccount(user)
    ) {
      return;
    }

    this.processingUserId = user.id;
    this.errorMessage = '';
    this.successMessage = '';
    const request = action === 'approve'
      ? this.adminService.approveUser(user.id)
      : this.adminService.rejectUser(user.id);

    request.subscribe({
      next: () => {
        this.users = this.users.filter(currentUser => currentUser.id !== user.id);
        this.successMessage = `${user.fullName} ${action === 'approve' ? 'approved' : 'rejected'}.`;
        this.processingUserId = null;
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(
          error,
          `Unable to ${action} ${user.fullName}. Please try again.`
        );
        this.processingUserId = null;
      }
    });
  }

  updateRole(user: UserResponse, role: Role): void {
    if (
      this.processingUserId !== null ||
      user.status !== 'ACTIVE' ||
      this.isOwnAccount(user) ||
      role === user.role
    ) {
      return;
    }

    this.processingUserId = user.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.adminService.updateUserRole(user.id, role).subscribe({
      next: updatedUser => {
        this.users = this.users.map(currentUser =>
          currentUser.id === updatedUser.id ? updatedUser : currentUser
        );
        this.successMessage = `${updatedUser.fullName}'s role updated to ${updatedUser.role}.`;
        this.processingUserId = null;
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(
          error,
          `Unable to update ${user.fullName}'s role. Please try again.`
        );
        this.processingUserId = null;
      }
    });
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (
      error instanceof HttpErrorResponse &&
      typeof error.error === 'object' &&
      error.error !== null &&
      'message' in error.error &&
      typeof error.error.message === 'string'
    ) {
      return error.error.message;
    }

    return fallback;
  }
}
