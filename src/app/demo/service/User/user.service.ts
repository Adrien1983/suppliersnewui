import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, map, catchError, distinctUntilChanged, shareReplay } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { JwtService } from './jwt.service';
import { User } from '../../api/User/user.model';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class UserService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser = this.currentUserSubject.asObservable().pipe(distinctUntilChanged());

  public isAuthenticated = this.currentUser.pipe(map((user) => !!user));
  
  constructor(private readonly http: HttpClient, private readonly jwtService: JwtService, private readonly router: Router) 
  {
    // Load the user on service initialization
    //const storedUser = localStorage.getItem('currentUser');
    const storedUser = sessionStorage.getItem('currentUser');
    if (storedUser) {
      const user: User = JSON.parse(storedUser);

      // Reinitialize roles based on the token
      const role = this.jwtService.getUserRole(user.token);
      user.roles = role ? [role] : [];

      this.currentUserSubject.next(user);
    }

    /*//const currentUserEmail = localStorage.getItem('currentUserEmail');
    const currentUserEmail = sessionStorage.getItem('currentUserEmail');
    console.log('currentUserEmail:', currentUserEmail);
    if (currentUserEmail) {
      
      //const storedUser = localStorage.getItem(`user_${currentUserEmail}`);
      const storedUser = sessionStorage.getItem(`user_${currentUserEmail}`);
      console.log('storedUser:', storedUser);
      if (storedUser) {
        const user: User = JSON.parse(storedUser);

        // Reinitialize roles based on the token
        const role = this.jwtService.getUserRole(user.token);
        user.roles = role ? [role] : [];

        this.currentUserSubject.next(user);
      }
    }*/
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>('/users/login', { user: credentials });
  }
     
  
  register(credentials: { userName: string; email: string; companyName: string; address: string; userType: string; password: string }): Observable<any> {
    return this.http.post<any>('/users/register', { user: credentials });
  }

  logout(email: string): void {
    this.clearCurrentUser();
    this.purgeAuth(email);
    this.router.navigate(['/']);
    //this.router.navigate(['/auth/login']);
  }

  setAuth(user: User): void {
    // Save the user object in storage
    //localStorage.setItem('currentUser', JSON.stringify(user));
    sessionStorage.setItem('currentUser', JSON.stringify(user));

    // Save the user object in storage using the email as part of the key
    //localStorage.setItem(`user_${user.email}`, JSON.stringify(user));
    //sessionStorage.setItem(`user_${user.email}`, JSON.stringify(user));

    // Save the email in storage of the currently logged-in user
    //localStorage.setItem('currentUserEmail', user.email);
    //sessionStorage.setItem('currentUserEmail', user.email);

    this.jwtService.saveToken(user.email, user.token);

    const role = this.jwtService.getUserRole(user.token);
    user.roles = role ? [role] : [];
    console.log('User authenticated:', user);

    this.currentUserSubject.next(user);
  }

  hasRole(role: string): boolean {
    const user = this.currentUserSubject.value;
    return user?.roles.includes(role) ?? false;
  }

  purgeAuth(email: string): void {
    this.jwtService.destroyToken(email);
    this.currentUserSubject.next(null);
  }

  isLoggedIn(email: string): boolean {
    const token = this.jwtService.getToken(email);
    return !!token;
  }

  getUserRole(token: string): string | null {
    return this.jwtService.getUserRole(token);
  }

  getCurrentUserEmail(): string | null {
    const user = this.currentUserSubject.value;
    console.log(user);
    return user?.email || null;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  clearCurrentUser(): void {
    /*const currentUserEmail = sessionStorage.getItem('currentUserEmail');
    if (currentUserEmail) {
      // Remove the user object from storage
      //localStorage.removeItem(`user_${currentUserEmail}`);
      sessionStorage.removeItem(`user_${currentUserEmail}`);
      //localStorage.removeItem('currentUserEmail');
      sessionStorage.removeItem('currentUserEmail');
    }*/
    const currentUser = sessionStorage.getItem('currentUser');
    if (currentUser) {
      // Remove the user object from storage
      sessionStorage.removeItem('currentUser');
    }
    this.currentUserSubject.next(null);
  }
}
