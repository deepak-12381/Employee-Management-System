import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  rememberMe = false;
  readonly errorMessage = signal('');
  readonly isLoading = signal(false);

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    this.authService.logout();
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    localStorage.removeItem('rememberedUsername');

    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      this.email = savedEmail;
      this.rememberMe = true;
    }

    this.errorMessage.set(
      this.route.snapshot.queryParamMap.get('message') ?? ''
    );
  }

  login(form: NgForm): void {
    this.errorMessage.set('');
    if (form.invalid) {
      this.errorMessage.set('Please enter a valid email and password.');
      return;
    }

    if (this.rememberMe) {
      localStorage.setItem('rememberedEmail', this.email.trim());
    } else {
      localStorage.removeItem('rememberedEmail');
    }

    this.isLoading.set(true);
    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        void this.router.navigate(['/dashboard']);
      },
      error: (error: unknown) => {
        this.errorMessage.set(
          this.getErrorMessage(error, 'Unable to log in. Please try again.')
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
