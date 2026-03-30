import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./auth/auth.component').then(m => m.AuthComponent)
  },
  {
    path: 'app',
    loadComponent: () =>
      import('./app-main/app-main.component').then(m => m.AppMainComponent),
    canActivate: [authGuard]
  },
  {
    path: 'google-callback',
    loadComponent: () =>
      import('./auth/google-callback.component').then(m => m.GoogleCallbackComponent)
  },
  { path: '**', redirectTo: '' }
];
