import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuthResponse {
  token: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'qma_token';
  private readonly EMAIL_KEY = 'qma_email';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiBase}/Auth/login`, { email, password })
      .pipe(tap(res => this.saveSession(res)));
  }

  register(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiBase}/Auth/register`, { email, password })
      .pipe(tap(res => this.saveSession(res)));
  }

  googleLogin(): void {
    window.location.href = `${environment.apiBase}/Auth/google-login`;
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY, res.token);
    localStorage.setItem(this.EMAIL_KEY, res.email ?? '');
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.EMAIL_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getEmail(): string {
    return localStorage.getItem(this.EMAIL_KEY) ?? '';
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
