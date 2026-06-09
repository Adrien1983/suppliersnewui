import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Register } from "../../api/Register/register.model";
import { ErrorService } from '../error.service';


@Injectable({
  providedIn: 'root'
})
export class RegisterService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getOwners(): Observable<Register[]> {
    return this.http.get<any>("/users/getowners")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Register[];
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load owners', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load owners', detail: formattedError, status: error.status });
        })
      );
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`/users/deleteuser?userId=${id}`);
  }

  updateUser(register: Partial<Register>): Observable<any> {
    return this.http.put("/users/updateuser", { user: register });
  }

  changePassword(password: Partial<any>): Observable<any> {
    return this.http.put("/users/changepassword", { user: password });
  }

  getAdminProfile(): Observable<Register> {
    return this.http.get<any>("/users/getadminprofile")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Register;
          } else {
            //throw new Error('Failed to load admin profile');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load admin profile', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load admin profile', detail: formattedError, status: error.status });
        })
      );
  }

  getOwnerProfile(): Observable<Register> {
    return this.http.get<any>("/users/getownerprofile")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Register;
          } else {
            //throw new Error('Failed to load admin profile');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load owner profile', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load owner profile', detail: formattedError, status: error.status });
        })
      );
  }

  getSupplierProfile(): Observable<Register> {
    return this.http.get<any>("/users/getsupplierprofile")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Register;
          } else {
            //throw new Error('Failed to load supplier profile');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load supplier profile', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load supplier profile', detail: formattedError, status: error.status });
        })
      );
  }
}