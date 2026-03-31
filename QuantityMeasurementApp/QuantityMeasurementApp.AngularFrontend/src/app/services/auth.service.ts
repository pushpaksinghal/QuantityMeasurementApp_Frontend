import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuthResponse {
  token: string;
  email: string;
  // Add other fields your API returns
  userId?: string;
  userName?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'qma_token';
  private readonly EMAIL_KEY = 'qma_email';
  private readonly USER_ID_KEY = 'qma_user_id';
  private readonly USER_NAME_KEY = 'qma_user_name';

  constructor(private http: HttpClient) {}

  /**
   * Login with email and password
   */
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/api/Auth/login`, { email, password })
      .pipe(tap(res => this.saveSession(res)));
  }

  /**
   * Register new user
   */
  register(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/api/Auth/register`, { email, password })
      .pipe(tap(res => this.saveSession(res)));
  }

  /**
   * Google OAuth login - redirects to backend
   */
  googleLogin(): void {
    // Your backend uses Google authentication with callback
    window.location.href = `${environment.apiUrl}/api/Auth/google-login`;
  }

  /**
   * Handle Google OAuth callback (if using frontend callback)
   */
  handleGoogleCallback(token: string, email: string): void {
    this.saveSession({ token, email });
  }

  /**
   * Save user session data
   */
  private saveSession(res: AuthResponse): void {
    if (res.token) {
      localStorage.setItem(this.TOKEN_KEY, res.token);
    }
    if (res.email) {
      localStorage.setItem(this.EMAIL_KEY, res.email);
    }
    // Save additional fields if available
    if ((res as any).userId) {
      localStorage.setItem(this.USER_ID_KEY, (res as any).userId);
    }
    if ((res as any).userName) {
      localStorage.setItem(this.USER_NAME_KEY, (res as any).userName);
    }
  }

  /**
   * Logout user
   */
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.EMAIL_KEY);
    localStorage.removeItem(this.USER_ID_KEY);
    localStorage.removeItem(this.USER_NAME_KEY);
  }

  /**
   * Get stored JWT token
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Get stored email
   */
  getEmail(): string {
    return localStorage.getItem(this.EMAIL_KEY) ?? '';
  }

  /**
   * Get stored user ID
   */
  getUserId(): string {
    return localStorage.getItem(this.USER_ID_KEY) ?? '';
  }

  /**
   * Get stored user name
   */
  getUserName(): string {
    return localStorage.getItem(this.USER_NAME_KEY) ?? '';
  }

  /**
   * Check if user is logged in
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
   * Get authorization header for API calls
   */
  getAuthHeader(): { Authorization: string } | {} {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}