import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { AdminDetails } from "../../../api/Dashboard/dash-owner.model";
import { LicenseDetails } from "../../../api/Dashboard/dash-owner.model";
import { ErrorService } from '../../error.service';


@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getAdmin(): Observable<AdminDetails> {
    return this.http.get<any>("/users/getadmin")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as AdminDetails;
          } else {
            //throw new Error('Failed to load supplier profile');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load owner details', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load owner details', detail: formattedError, status: error.status });
        })
      );
  }

  getOwnerLicense(): Observable<LicenseDetails> {
    return this.http.get<any>("/users/getOwnerLicense")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as LicenseDetails;
          } else {
            //throw new Error('Failed to load supplier profile');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load license details', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load license details', detail: formattedError, status: error.status });
        })
      );
  }
}