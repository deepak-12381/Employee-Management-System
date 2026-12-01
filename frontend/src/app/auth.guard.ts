 import { inject } from '@angular/core';
 import { CanActivateFn, Router } from '@angular/router';
 import { Role } from './models/auth';
 import { AuthService } from './services/auth';

 export const authGuard: CanActivateFn = () => {
   const authService = inject(AuthService);
   const router = inject(Router);

   return authService.isLoggedIn() || router.createUrlTree(['/']);
 };

 export const roleGuard: CanActivateFn = route => {
   const authService = inject(AuthService);
   const router = inject(Router);
   const allowedRoles = route.data['roles'] as readonly Role[] | undefined;
   const role = authService.getRole();

   return (
     (allowedRoles && role && allowedRoles.includes(role)) ||
     router.createUrlTree(['/dashboard'])
   );
 };