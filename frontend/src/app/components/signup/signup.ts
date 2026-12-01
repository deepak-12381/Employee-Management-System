import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RegisterRequest } from '../../models/auth';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class SignupComponent {
  fullName = '';
  email = '';
  department = '';
  password = '';
  confirmPassword = '';
  readonly errorMessage = signal('');
  readonly isLoading = signal(false);
  readonly isRegistered = signal(false);

  private readonly authService = inject(AuthService);

  register(form: NgForm): void {
    this.errorMessage.set('');

    if (form.invalid) {
      this.errorMessage.set(
        'Please complete all fields with a valid email and a password of at least 6 characters.'
      );
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage.set('Password must be at least 6 characters.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }

    const request: RegisterRequest = {
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password,
      department: this.department.trim()
    };

    this.isLoading.set(true);
    this.authService.register(request).subscribe({
      next: () => this.isRegistered.set(true),
      error: (error: unknown) => {
        this.errorMessage.set(
          this.getErrorMessage(error, 'Unable to create your account. Please try again.')
        );
        this.isLoading.set(false);
      },
      complete: () => this.isLoading.set(false)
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
