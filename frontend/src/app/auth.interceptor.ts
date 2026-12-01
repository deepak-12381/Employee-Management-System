import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { AuthService } from './services/auth';

const SESSION_EXPIRED_MESSAGE =
  'Your session has expired. Please log in again.';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const requestUrl = new URL(request.url, environment.apiUrl);
  const isBackendRequest = requestUrl.origin === environment.apiUrl;
  const isPublicAuthRequest =
    requestUrl.pathname === '/api/auth/login' ||
    requestUrl.pathname === '/api/auth/register';

  const token = localStorage.getItem('ems_token');
  const outgoingRequest =
    isBackendRequest && !isPublicAuthRequest && token
      ? request.clone({
          setHeaders: { Authorization: `Bearer ${token}` }
        })
      : request;

  return next(outgoingRequest).pipe(
    catchError((error: unknown) => {
      if (
        isBackendRequest &&
        !isPublicAuthRequest &&
        error instanceof HttpErrorResponse &&
        error.status === 401
      ) {
        authService.logout();
        void router.navigate(['/'], {
          queryParams: { message: SESSION_EXPIRED_MESSAGE }
        });
      }

      return throwError(() => error);
    })
  );
};
