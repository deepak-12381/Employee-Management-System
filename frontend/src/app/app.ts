import { Component, HostListener, OnInit, signal } from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';
import { filter } from 'rxjs';
import { AuthUser, Role } from './models/auth';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private timeout: ReturnType<typeof setTimeout> | undefined;
  readonly currentUser = signal<AuthUser | null>(null);

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService
  ) {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => {
        this.syncAuthState();
        this.startTimeout();
      });
  }

  ngOnInit(): void {
    this.syncAuthState();
    this.startTimeout();
  }

  @HostListener('document:mousemove')
  @HostListener('document:keydown')
  @HostListener('document:click')
  resetTimer(): void {
    this.startTimeout();
  }

  logout(): void {
    this.authService.logout();
    this.syncAuthState();
    clearTimeout(this.timeout);
    void this.router.navigate(['/']);
  }

  canManageEmployees(role: Role): boolean {
    return role === 'ADMIN' || role === 'MANAGER';
  }

  private syncAuthState(): void {
    this.currentUser.set(
      this.authService.isLoggedIn() ? this.authService.getUser() : null
    );
  }

  private startTimeout(): void {
    clearTimeout(this.timeout);

    if (!this.authService.isLoggedIn()) {
      return;
    }

    this.timeout = setTimeout(() => {
      const currentPath = this.router.url.split(/[?#]/, 1)[0];
      const isPublicAuthPage = currentPath === '/' || currentPath === '/signup';

      if (!isPublicAuthPage) {
        alert('Session expired. Login again.');
      }

      this.authService.logout();
      this.syncAuthState();

      if (!isPublicAuthPage) {
        void this.router.navigate(['/']);
      }
    }, 5 * 60 * 1000);
  }
}
