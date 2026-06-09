import { Injectable } from '@angular/core';
import { Router } from '@angular/router';


@Injectable({
  providedIn: 'root'
})
export class ErrorService {

  constructor( private router: Router) {}

  formatErrors(errors: any): string {
    if (!errors) {
      return '';
    }
    return Object.keys(errors).map(key => `${key}: ${errors[key].join(', ')}`).join(' ');
  }

  handleUnauthorizedError(): void {
    // Redirect to the login page
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 5000); // Wait 5 seconds before redirecting
  }
}