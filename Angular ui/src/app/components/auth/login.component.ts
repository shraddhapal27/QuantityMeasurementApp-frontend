import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoadingSpinnerComponent } from '../shared/loading-spinner.component';
import { ErrorBannerComponent } from '../shared/error-banner.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingSpinnerComponent, ErrorBannerComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  isLoading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const token = params.get('token');
      if (!token) return;

      this.isLoading = true;
      this.error = null;
      this.authService.handleRedirectToken(token).subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigate(['/measurement']);
        },
        error: (err) => {
          this.isLoading = false;
          this.error = err.message || 'Google sign-in failed.';
        },
      });
    });
  }

  signInWithGoogle(): void {
    this.authService.loginWithGoogle();
  }

  continueAsGuest(): void {
    this.router.navigate(['/measurement']);
  }
}
