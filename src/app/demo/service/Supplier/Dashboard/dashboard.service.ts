import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { OwnerDetails } from "../../../api/Dashboard/dash-supplier.model";
import { LicenseDetails } from "../../../api/Dashboard/dash-supplier.model";
import { ErrorService } from '../../error.service';


@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getOwnerProfileBySupplier(): Observable<OwnerDetails> {
    return this.http.get<any>("/users/getownerprofilebysupplier")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as OwnerDetails;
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

  getOwnerLicenseBySupplier(): Observable<LicenseDetails> {
    return this.http.get<any>("/users/getOwnerLicenseBySupplier")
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