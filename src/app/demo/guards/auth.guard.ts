/*import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { UserService } from '../service/User/user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private userService: UserService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRole = route.data['expectedRole'];
    const isLoggedIn = this.userService.isLoggedIn();
    //const userRole = this.userService.getUserRole();

                                        //userRole === expectedRole
    if (isLoggedIn && (!expectedRole || this.userService.hasRole(expectedRole))) {
      return true;
    } else {
      this.router.navigate(['/']);
      return false;
    }
  }
}*/
import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { UserService } from '../service/User/user.service';
import { JwtService } from '../service/User/jwt.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private userService: UserService, private jwtService: JwtService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const expectedRole = route.data['expectedRole'];
    //const email = this.userService.getCurrentUserEmail();
    const user = this.userService.getCurrentUser();
    //if (!email) {
    if (!user) {
      console.log("Can activate 1");
      //this.router.navigate(['/auth/login']);
      this.router.navigate(['/']);
      return false;
    }
    //const token = this.jwtService.getToken(email);
    const token = user.token;

    if (token && this.jwtService.getUserRole(token) === expectedRole) {
      return true;
    } else {
      console.log("Can activate 2");
      //this.router.navigate(['/auth/login']);
      this.router.navigate(['/']);
      return false;
    }
  }
}