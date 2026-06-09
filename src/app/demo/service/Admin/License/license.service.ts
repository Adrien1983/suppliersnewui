import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { License } from '../../../api/License/license.model';
import { ErrorService } from '../../error.service';

@Injectable({
  providedIn: 'root'
})
export class LicenseService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  /*getLicenses(): Observable<License[]> {
    return this.http.get<any>("/licenses/get")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as License[];
          } else {
            throw new Error('Failed to load licenses');
          }
        })
      );
  }*/

  getLicenses(): Observable<License[]> {
    return this.http.get<any>("/licenses/get")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as License[];
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load licenses', detail: formattedError });          
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load licenses', detail: formattedError, status: error.status });
        })
      );
  }

  getOwners(): Observable<any[]> {
    return this.http.get<any>("/users/getowners")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data
            .filter(owner => !owner.licenseId) // Filter owners with null or empty licenseId
            .map(owner => ({
              label: owner.userName,
              value: owner.id
            }));
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            return throwError({ message: response.message || 'Failed to load owners', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load owners', detail: formattedError, status: error.status });
        })
      );
  }

  createLicense(license: Partial<License>): Observable<any> {
    return this.http.post("/licenses", license);
  }

  updateLicense(license: Partial<License>): Observable<any> {
    return this.http.put("/licenses/update", license);
  }

  deleteLicenses(ids: string[]): Observable<any> {
    return this.http.delete("/licenses/delete", { body: { ids } });
  }
}