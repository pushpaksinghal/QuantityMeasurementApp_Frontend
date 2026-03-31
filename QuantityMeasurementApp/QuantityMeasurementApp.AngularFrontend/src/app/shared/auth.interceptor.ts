import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  // Skip adding token for authentication endpoints
  const isAuthEndpoint = req.url.includes('/api/Auth/login') || 
                         req.url.includes('/api/Auth/register') ||
                         req.url.includes('/api/Auth/google') ||
                         req.url.includes('/Auth/login') ||
                         req.url.includes('/Auth/register') ||
                         req.url.includes('/Auth/google');

  // Add token only if it exists and it's not an auth endpoint
  if (token && !isAuthEndpoint) {
    const cloned = req.clone({
      setHeaders: { 
        Authorization: `Bearer ${token}`
      }
    });
    return next(cloned);
  }

  return next(req);
};