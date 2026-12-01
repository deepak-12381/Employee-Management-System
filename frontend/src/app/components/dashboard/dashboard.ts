import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthUser, Role, UserResponse } from '../../models/auth';
import { AdminService } from '../../services/admin';
import { AuthService } from '../../services/auth';
import { EmployeeService } from '../../services/employee';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly adminService = inject(AdminService);
  private readonly employeeService = inject(EmployeeService);
  readonly user: AuthUser | null = this.authService.getUser();
  profile: UserResponse | null = null;
  profileLoading = false;
  profileError = '';
  totalEmployees: number | null = null;
  pendingApprovals: number | null = null;
  employeeCountError = '';
  pendingApprovalsError = '';

  ngOnInit(): void {
    if (this.user?.role === 'EMPLOYEE') {
      this.profileLoading = true;
      this.authService.me().subscribe({
        next: profile => this.profile = profile,
        error: () => this.profileError = 'Unable to load your profile.'
      }).add(() => this.profileLoading = false);
      return;
    }

    if (this.user?.role !== 'ADMIN') {
      return;
    }

    this.employeeService.getEmployees().subscribe({
      next: employees => this.totalEmployees = employees.length,
      error: () => this.employeeCountError = 'Unable to load employee count.'
    });

    this.adminService.getUsers('PENDING').subscribe({
      next: users => this.pendingApprovals = users.length,
      error: () => this.pendingApprovalsError = 'Unable to load pending approvals.'
    });
  }

  canManageEmployees(role: Role | undefined): boolean {
    return role === 'ADMIN' || role === 'MANAGER';
  }

  get roleTitle(): string {
    switch (this.user?.role) {
      case 'ADMIN':
        return 'Administrator dashboard';
      case 'MANAGER':
        return 'Manager dashboard';
      case 'EMPLOYEE':
        return 'Employee dashboard';
      default:
        return 'Dashboard';
    }
  }
}
