import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-google-callback',
  standalone: true,
  template: `<p style="color:#fff;text-align:center;margin-top:3rem">Signing you in…</p>`
})
export class GoogleCallbackComponent implements OnInit {
  constructor(private router: Router) {}

  ngOnInit(): void {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const email = params.get('email');

    if (token) {
      localStorage.setItem('qma_token', token);
      localStorage.setItem('qma_email', email ?? '');
      this.router.navigate(['/app']);
    } else {
      alert('Google login failed');
      this.router.navigate(['/']);
    }
  }
}
