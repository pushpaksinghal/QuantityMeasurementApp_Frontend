import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent {
  activeTab: 'login' | 'signup' = 'signup';

  loginForm: FormGroup;
  signupForm: FormGroup;

  loginError = '';
  signupError = '';

  loginLoading = false;
  signupLoading = false;

  showLoginPass = false;
  showSignupPass = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/app']);
    }

    this.loginForm = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    this.signupForm = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  /** Converts any HttpErrorResponse into a human-readable string */
  private parseError(err: HttpErrorResponse, fallback: string): string {
    // Network failure, CORS block, or API not running
    if (err.status === 0) {
      return 'Cannot reach the server. Make sure the API is running.';
    }
    const body = err.error;
    if (typeof body === 'string' && body.trim()) return body.trim();
    if (Array.isArray(body)) return body.map((e: any) => e?.description ?? e).join(' ');
    if (body?.message) return body.message;
    if (body?.title)   return body.title;
    return fallback;
  }

  switchTab(tab: 'login' | 'signup'): void {
    this.activeTab = tab;
    this.loginError = '';
    this.signupError = '';
  }

  handleLogin(): void {
    if (this.loginForm.invalid) {
      this.loginError = 'Please fill in all fields correctly.';
      return;
    }
    this.loginError = '';
    this.loginLoading = true;
    const { email, password } = this.loginForm.value;

    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/app']),
      error: (err: HttpErrorResponse) => {
        this.loginError = this.parseError(err, 'Login failed.');
        this.loginLoading = false;
      },
      complete: () => { this.loginLoading = false; }
    });
  }

  handleSignup(): void {
    if (this.signupForm.invalid) {
      this.signupError = 'Email and password (min 6 chars) are required.';
      return;
    }
    this.signupError = '';
    this.signupLoading = true;
    const { email, password } = this.signupForm.value;

    this.auth.register(email, password).subscribe({
      next: () => this.router.navigate(['/app']),
      error: (err: HttpErrorResponse) => {
        this.signupError = this.parseError(err, 'Registration failed.');
        this.signupLoading = false;
      },
      complete: () => { this.signupLoading = false; }
    });
  }

  handleGoogleLogin(): void {
    this.auth.googleLogin();
  }
}
