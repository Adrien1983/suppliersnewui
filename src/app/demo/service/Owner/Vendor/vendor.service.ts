import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Detail } from "../../../api/Vendor/vendor-owner.model";
import { ErrorService } from '../../error.service';
//import { Billdetails } from '../../api/Bill/billdetails.model';

@Injectable({
  providedIn: 'root'
})
export class VendorService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getVendors(): Observable<Detail[]> {
    return this.http.get<any>("/owners/getvendors")
      .pipe(
        map(response => {
          if (response.success) {
            //console.log(response);
            return response.data as Detail[];
          } else {
            //throw new Error('Failed to load detail');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load vendors', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load vendors', detail: formattedError, status: error.status });
        })
      );
  }
}