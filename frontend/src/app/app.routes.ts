 import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login';
import { SignupComponent } from './components/signup/signup';
import { DashboardComponent } from './components/dashboard/dashboard';
import { EmployeeComponent } from './components/employee/employee';
import { AdminUsersComponent } from './components/admin-users/admin-users';
import { authGuard, roleGuard } from './auth.guard';
import { Role } from './models/auth';

const employeeManagementRoles: readonly Role[] = ['ADMIN', 'MANAGER'];
const adminRoles: readonly Role[] = ['ADMIN'];

export const routes: Routes = [
  {
    path: '',
    component: LoginComponent
  },
  {
    path: 'signup',
    component: SignupComponent
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  {
    path: 'admin/users',
    component: AdminUsersComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: adminRoles }
  },
  {
    path: 'employees',
    component: EmployeeComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: employeeManagementRoles }
  },
  {
    path: '**',
    redirectTo: ''
  }

];